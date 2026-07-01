"""
LIVETRADE V7 — XAUUSD
Mereplikasi persis feature engineering dari mainv7 training script:
  - Basic features (EMA, RSI, ATR, displacement, wick, return)
  - SMC features (swing, BOS, CHoCH, FVG, sweep, premium/discount)
  - Session (London/NY, Asia range sweep)
  - Multi-TF trend bias (M15, M30, H1, H4) via merge_asof
  - CUSUM event filter (recomputed di rolling window utk live)
  - HTF context filter (H1 & H4 searah) sebelum entry

Menjalankan live signal generation di MT5, kirim order market/limit
sesuai prediksi model, dan notifikasi ke Telegram (opsional).

CATATAN PENTING:
- Sesuaikan SYMBOL, MODEL_PATH, MAGIC, LOT, TELEGRAM_TOKEN/CHAT_ID di CONFIG.
- Jalankan script ini di jam yg sama dengan broker time MT5 (server time),
  karena filter session (London/NY hour) dihitung dari df["time"] hasil MT5
  (server time), BUKAN local time.
- Script ini polling tiap X detik, cek candle M5 baru saja yg closed.
"""

import time
import json
import logging
from pathlib import Path
from datetime import datetime, timezone

import numpy as np
import pandas as pd
import joblib
import MetaTrader5 as mt5
import requests

# ==========================================================
# CONFIG
# ==========================================================

SYMBOL       = "XAUUSD"          # sesuaikan suffix broker kalau ada, mis. "XAUUSD."
MAGIC        = 77007
LOT          = 0.01
DEVIATION    = 20
POLL_SECONDS = 15                # interval cek candle baru
LOOKAHEAD_BARS_FETCH = 1500      # jumlah candle M5 yang ditarik tiap cycle (utk hitung indikator+cusum)

MODEL_PATH   = Path("./output/v7.1/xgb_model_v1.pkl")
STATE_PATH   = Path("./livetrade_v7_state.json")   # simpan last processed candle time
LOG_PATH     = Path("./livetrade_v7.log")

CONF_THRESHOLD = 0.70   # minimum confidence utk eksekusi (sesuai threshold audit training)

TELEGRAM_TOKEN = ""     # isi kalau mau notifikasi, kosongkan kalau tidak
TELEGRAM_CHAT_ID = ""

# ==========================================================
# LOGGING
# ==========================================================

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(message)s",
    handlers=[
        logging.FileHandler(LOG_PATH, encoding="utf-8"),
        logging.StreamHandler(),
    ],
)
log = logging.getLogger("livetrade_v7")


# ==========================================================
# TELEGRAM
# ==========================================================

def send_telegram(msg: str):
    if not TELEGRAM_TOKEN or not TELEGRAM_CHAT_ID:
        return
    try:
        url = f"https://api.telegram.org/bot{TELEGRAM_TOKEN}/sendMessage"
        requests.post(url, json={"chat_id": TELEGRAM_CHAT_ID, "text": msg}, timeout=10)
    except Exception as e:
        log.warning(f"Telegram gagal kirim: {e}")


# ==========================================================
# STATE (biar gak eksekusi candle yang sama 2x)
# ==========================================================

def load_state():
    if STATE_PATH.exists():
        return json.loads(STATE_PATH.read_text())
    return {"last_candle_time": None}


def save_state(state):
    STATE_PATH.write_text(json.dumps(state))


# ==========================================================
# MT5 DATA FETCH
# ==========================================================

TF_MAP = {
    "M5":  mt5.TIMEFRAME_M5,
    "M15": mt5.TIMEFRAME_M15,
    "M30": mt5.TIMEFRAME_M30,
    "H1":  mt5.TIMEFRAME_H1,
    "H4":  mt5.TIMEFRAME_H4,
}


def fetch_mt5(symbol, timeframe, n_bars):
    rates = mt5.copy_rates_from_pos(symbol, timeframe, 0, n_bars)
    if rates is None or len(rates) == 0:
        raise RuntimeError(f"Gagal fetch data MT5 utk {symbol} {timeframe}: {mt5.last_error()}")
    df = pd.DataFrame(rates)
    df["time"] = pd.to_datetime(df["time"], unit="s")
    df = df.rename(columns={"tick_volume": "volume"})
    df = df[["time", "open", "high", "low", "close", "volume"]]
    return df


# ==========================================================
# FEATURE ENGINEERING (identik dengan training script)
# ==========================================================

def add_basic_features(df):
    close = df["close"]

    for p in [20, 50, 100, 200]:
        df[f"ema_{p}"] = close.ewm(span=p, adjust=False).mean()

    delta = close.diff()
    gain  = delta.clip(lower=0)
    loss  = -delta.clip(upper=0)

    rs = gain.rolling(14).mean() / loss.rolling(14).mean()
    df["rsi_14"] = 100 - (100 / (1 + rs))

    prev_close = close.shift(1)
    tr = pd.concat(
        [
            df["high"] - df["low"],
            (df["high"] - prev_close).abs(),
            (df["low"]  - prev_close).abs(),
        ],
        axis=1,
    ).max(axis=1)

    df["atr_14"] = tr.rolling(14).mean()

    df["body_size"] = (df["close"] - df["open"]).abs()
    df["displacement"] = df["body_size"] / df["atr_14"]
    df["strong_displacement"] = (df["displacement"] > 1.5).astype(int)

    df["candle_range"] = df["high"] - df["low"]
    df["upper_wick"] = df["high"] - np.maximum(df["open"], df["close"])
    df["lower_wick"] = np.minimum(df["open"], df["close"]) - df["low"]

    df["return_1"] = close.pct_change(1)
    df["return_3"] = close.pct_change(3)
    df["return_5"] = close.pct_change(5)

    return df


def trend_bias(df):
    ema20  = df["close"].ewm(span=20,  adjust=False).mean()
    ema50  = df["close"].ewm(span=50,  adjust=False).mean()
    ema200 = df["close"].ewm(span=200, adjust=False).mean()

    return np.select(
        [
            (ema20 > ema50) & (ema50 > ema200),
            (ema20 < ema50) & (ema50 < ema200),
        ],
        [1, -1],
        default=0,
    )


def add_smc_features(m5, window=3):
    m5["swing_high"] = (
        m5["high"] == m5["high"].rolling(window * 2 + 1, center=True).max()
    ).astype(int)

    m5["swing_low"] = (
        m5["low"] == m5["low"].rolling(window * 2 + 1, center=True).min()
    ).astype(int)

    m5["last_swing_high"] = np.where(m5["swing_high"] == 1, m5["high"], np.nan)
    m5["last_swing_high"] = pd.Series(m5["last_swing_high"]).ffill().values

    m5["last_swing_low"] = np.where(m5["swing_low"] == 1, m5["low"], np.nan)
    m5["last_swing_low"] = pd.Series(m5["last_swing_low"]).ffill().values

    m5["dist_swing_high"] = m5["last_swing_high"] - m5["close"]
    m5["dist_swing_low"]  = m5["close"] - m5["last_swing_low"]

    range_mid = (m5["last_swing_high"] + m5["last_swing_low"]) / 2
    m5["premium_discount"] = m5["close"] - range_mid

    m5["bos_bullish"] = (m5["close"] > m5["last_swing_high"].shift(1)).astype(int)
    m5["bos_bearish"] = (m5["close"] < m5["last_swing_low"].shift(1)).astype(int)

    m5["choch_bullish"] = (
        (m5["bos_bullish"] == 1) & (m5["bos_bearish"].shift(1) == 1)
    ).astype(int)

    m5["choch_bearish"] = (
        (m5["bos_bearish"] == 1) & (m5["bos_bullish"].shift(1) == 1)
    ).astype(int)

    # NB: shift(-1) pakai data candle depan → di live, candle TERAKHIR (belum closed
    # penuh secara historis-forward) akan NaN utk fitur ini. Makanya kita selalu
    # proses candle ke -2 (candle closed terakhir), bukan candle ke -1 (candle berjalan).
    m5["bullish_fvg"] = (m5["low"].shift(-1) > m5["high"].shift(1)).astype(int)
    m5["bearish_fvg"] = (m5["high"].shift(-1) < m5["low"].shift(1)).astype(int)

    m5["bullish_fvg_size"] = (m5["low"].shift(-1) - m5["high"].shift(1)).clip(lower=0)
    m5["bearish_fvg_size"] = (m5["low"].shift(1) - m5["high"].shift(-1)).clip(lower=0)

    m5["sweep_high"] = (
        (m5["high"] > m5["high"].shift(1)) & (m5["close"] < m5["high"].shift(1))
    ).astype(int)

    m5["sweep_low"] = (
        (m5["low"] < m5["low"].shift(1)) & (m5["close"] > m5["low"].shift(1))
    ).astype(int)

    return m5


def add_session_features(m5):
    hour = m5["time"].dt.hour

    m5["is_london"]  = ((hour >= 14) & (hour < 20)).astype(int)
    m5["is_newyork"] = ((hour >= 19) & (hour <= 23)).astype(int)

    m5["date"] = m5["time"].dt.date

    asia = m5[(m5["time"].dt.hour >= 0) & (m5["time"].dt.hour < 7)]

    asia_range = asia.groupby("date").agg(
        asia_high=("high", "max"),
        asia_low=("low",  "min")
    )

    m5 = m5.merge(asia_range, on="date", how="left")

    m5["asia_sweep_high"] = (m5["high"] > m5["asia_high"]).astype(int)
    m5["asia_sweep_low"]  = (m5["low"]  < m5["asia_low"]).astype(int)

    m5.drop(columns=["date"], inplace=True)
    return m5


def merge_htf(m5, m15, m30, h1, h4):
    for df_tf, name in [(m15, "m15"), (m30, "m30"), (h1, "h1"), (h4, "h4")]:
        df_tf[f"{name}_trend"] = trend_bias(df_tf)
        m5 = pd.merge_asof(
            m5,
            df_tf[["time", f"{name}_trend"]],
            on="time",
            direction="backward",
        )
    return m5


def cusum_filter(close, h):
    events = []
    s_pos = 0.0
    s_neg = 0.0
    close_vals = close.values
    for i in range(1, len(close_vals)):
        diff  = close_vals[i] - close_vals[i - 1]
        s_pos = max(0.0, s_pos + diff)
        s_neg = min(0.0, s_neg + diff)
        if s_pos >= h:
            s_pos = 0.0
            events.append(i)
        elif s_neg <= -h:
            s_neg = 0.0
            events.append(i)
    return set(events)


def build_feature_frame():
    """Fetch semua timeframe dari MT5, generate fitur identik training."""
    m5  = fetch_mt5(SYMBOL, TF_MAP["M5"],  LOOKAHEAD_BARS_FETCH)
    m15 = fetch_mt5(SYMBOL, TF_MAP["M15"], LOOKAHEAD_BARS_FETCH)
    m30 = fetch_mt5(SYMBOL, TF_MAP["M30"], LOOKAHEAD_BARS_FETCH)
    h1  = fetch_mt5(SYMBOL, TF_MAP["H1"],  LOOKAHEAD_BARS_FETCH)
    h4  = fetch_mt5(SYMBOL, TF_MAP["H4"],  LOOKAHEAD_BARS_FETCH)

    m5 = add_basic_features(m5)
    m5 = add_smc_features(m5)
    m5 = add_session_features(m5)
    m5 = merge_htf(m5, m15, m30, h1, h4)

    # CUSUM threshold sama seperti training: rata2 rolling ATR
    cusum_h = m5["atr_14"].rolling(100).mean().fillna(m5["atr_14"].mean()).mean()
    cusum_events = cusum_filter(m5["close"], h=cusum_h)

    return m5, cusum_events, cusum_h


# ==========================================================
# SIGNAL LOGIC (mirror label engine, tapi utk 1 candle live)
# ==========================================================

def evaluate_signal(m5, cusum_events, model_bundle):
    """
    Evaluasi candle CLOSED terakhir (index -2, karena index -1 = candle
    berjalan/belum closed di MT5 copy_rates_from_pos).
    Return dict signal atau None kalau NO_TRADE / tidak lolos gate.
    """
    idx = len(m5) - 2  # candle closed terakhir
    if idx < 100:
        log.warning("Data belum cukup panjang.")
        return None

    row_time = m5["time"].iloc[idx]

    # --- CUSUM GATE ---
    if idx not in cusum_events:
        log.info(f"[{row_time}] Bukan CUSUM event. Skip.")
        return None

    atr = m5["atr_14"].iloc[idx]
    price = m5["close"].iloc[idx]

    if pd.isna(atr) or atr <= 0:
        log.info(f"[{row_time}] ATR invalid. Skip.")
        return None

    h1_trend = m5["h1_trend"].iloc[idx]
    h4_trend = m5["h4_trend"].iloc[idx]

    bull_context = (h1_trend == 1  and h4_trend == 1)
    bear_context = (h1_trend == -1 and h4_trend == -1)

    if not (bull_context or bear_context):
        log.info(f"[{row_time}] HTF context tidak searah (H1={h1_trend}, H4={h4_trend}). Skip.")
        return None

    # --- MODEL PREDICTION ---
    model    = model_bundle["model"]
    encoder  = model_bundle["encoder"]
    features = model_bundle["features"]

    row = m5.iloc[[idx]][features].replace([np.inf, -np.inf], np.nan).fillna(0)

    proba = model.predict_proba(row)[0]
    pred_id = int(np.argmax(proba))
    pred_label = encoder.inverse_transform([pred_id])[0]
    confidence = float(proba[pred_id])

    log.info(f"[{row_time}] Prediksi={pred_label} conf={confidence:.3f} "
              f"H1={h1_trend} H4={h4_trend} ATR={atr:.3f}")

    if pred_label == "NO_TRADE":
        return None

    if confidence < CONF_THRESHOLD:
        log.info(f"[{row_time}] Confidence {confidence:.3f} < {CONF_THRESHOLD}. Skip.")
        return None

    # samakan arah prediksi model dengan context HTF (safety check)
    if pred_label == "BUY" and not bull_context:
        return None
    if pred_label == "SELL" and not bear_context:
        return None

    if pred_label == "BUY":
        sl = price - atr
        tp = price + atr * 2.0
    else:
        sl = price + atr
        tp = price - atr * 2.0

    return {
        "time": row_time,
        "direction": pred_label,
        "price": price,
        "sl": sl,
        "tp": tp,
        "confidence": confidence,
        "atr": atr,
    }


# ==========================================================
# ORDER EXECUTION
# ==========================================================

def place_order(signal):
    symbol_info = mt5.symbol_info(SYMBOL)
    if symbol_info is None:
        log.error(f"Symbol {SYMBOL} tidak ditemukan di MT5.")
        return False

    if not symbol_info.visible:
        mt5.symbol_select(SYMBOL, True)

    tick = mt5.symbol_info_tick(SYMBOL)
    order_type = mt5.ORDER_TYPE_BUY if signal["direction"] == "BUY" else mt5.ORDER_TYPE_SELL
    exec_price = tick.ask if signal["direction"] == "BUY" else tick.bid

    request = {
        "action":       mt5.TRADE_ACTION_DEAL,
        "symbol":       SYMBOL,
        "volume":       LOT,
        "type":         order_type,
        "price":        exec_price,
        "sl":           round(signal["sl"], symbol_info.digits),
        "tp":           round(signal["tp"], symbol_info.digits),
        "deviation":    DEVIATION,
        "magic":        MAGIC,
        "comment":      f"v7_{signal['direction']}_{signal['confidence']:.2f}",
        "type_time":    mt5.ORDER_TIME_GTC,
        "type_filling": mt5.ORDER_FILLING_IOC,
    }

    result = mt5.order_send(request)

    if result.retcode != mt5.TRADE_RETCODE_DONE:
        log.error(f"Order gagal: retcode={result.retcode} comment={result.comment}")
        send_telegram(f"❌ Order {signal['direction']} GAGAL: {result.comment}")
        return False

    log.info(f"Order sukses: {signal['direction']} @ {exec_price} "
              f"SL={signal['sl']:.2f} TP={signal['tp']:.2f}")

    send_telegram(
        f"✅ {signal['direction']} XAUUSD\n"
        f"Entry: {exec_price:.2f}\n"
        f"SL: {signal['sl']:.2f}\n"
        f"TP: {signal['tp']:.2f}\n"
        f"Conf: {signal['confidence']:.2%}\n"
        f"Time: {signal['time']}"
    )
    return True


# ==========================================================
# MAIN LOOP
# ==========================================================

def main():
    if not mt5.initialize():
        log.error(f"MT5 initialize gagal: {mt5.last_error()}")
        return

    log.info("MT5 terkoneksi.")
    send_telegram("🚀 Livetrade V7 dimulai.")

    if not MODEL_PATH.exists():
        log.error(f"Model tidak ditemukan di {MODEL_PATH}")
        mt5.shutdown()
        return

    model_bundle = joblib.load(MODEL_PATH)
    log.info(f"Model loaded. Fitur: {len(model_bundle['features'])}")

    state = load_state()

    try:
        while True:
            try:
                m5, cusum_events, cusum_h = build_feature_frame()
                candle_time = str(m5["time"].iloc[-2])

                if state["last_candle_time"] == candle_time:
                    # candle closed terakhir sudah diproses, tunggu candle baru
                    pass
                else:
                    signal = evaluate_signal(m5, cusum_events, model_bundle)
                    if signal:
                        place_order(signal)
                    state["last_candle_time"] = candle_time
                    save_state(state)

            except Exception as e:
                log.exception(f"Error di loop utama: {e}")

            time.sleep(POLL_SECONDS)

    except KeyboardInterrupt:
        log.info("Dihentikan manual (Ctrl+C).")
    finally:
        mt5.shutdown()
        send_telegram("🛑 Livetrade V7 berhenti.")


if __name__ == "__main__":
    main()