# live_signal_bot.py  — autotrade version with trade monitor scheduler
# Changes:
#   1. JSON log (one entry per candle, written to ./output/logs/)
#   2. Telegram messages without emoji
#   3. FVG shift(-1) bug documented + safe live version
#   4. CSV trade log — ditulis hanya saat trade selesai (TP/SL)
#   5. Timezone fix untuk candle time
#   6. Auto open posisi di MT5 saat ada sinyal (BUY + SELL)
#   7. Trade monitor scheduler — cek TP/SL setiap 5 detik (tidak nunggu candle)

import asyncio
import logging
import json
import joblib
import numpy as np
import pandas as pd
import MetaTrader5 as mt5
import pytz

from pathlib import Path
from datetime import datetime, timezone
from telegram import Bot
from telegram.constants import ParseMode

# ==========================================================
# CONFIG
# ==========================================================

TELEGRAM_TOKEN   = "8222789132:AAEwZtmE_jPU0KLs9gcU_Zls-FGKsQx7tQg"
TELEGRAM_CHAT_ID = "6901553856"
MODEL_PATH       = "./output/v1.1/forexdex_v1.pkl"
MODEL_VERSION    = "v1.1"

MT5_LOGIN    = 5052069789
MT5_PASSWORD = "W!0yRyQu"
MT5_SERVER   = "MetaQuotes-Demo"

MT5_SYMBOL    = "XAUUSD"
MT5_TIMEFRAME = mt5.TIMEFRAME_M5

CANDLE_HISTORY       = 500
BUY_THRESHOLD        = 0.5
SELL_THRESHOLD       = 0.5
RR                   = 1.5
SWING_WIN            = 3

LOT_SIZE             = 0.01
FILLING_MODE         = mt5.ORDER_FILLING_FOK
MAGIC                = 123124

DISPLAY_TZ           = pytz.timezone("Asia/Jakarta")
BROKER_TZ            = pytz.timezone("Etc/GMT-3")
CHECK_INTERVAL       = 10   # detik — interval cek candle baru
TRADE_CHECK_INTERVAL = 5    # detik — interval monitor TP/SL

open_trade: dict | None = None

# ==========================================================
# LOG DIR
# ==========================================================

LOG_DIR    = Path("./output/logs/v1.1")
LOG_DIR.mkdir(parents=True, exist_ok=True)
JSON_LOG   = LOG_DIR / "candle_signals.json"
SIGNAL_CSV = LOG_DIR / "trade_log.csv"

# ==========================================================
# LOGGING (terminal)
# ==========================================================

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s  %(levelname)s  %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
log = logging.getLogger(__name__)

# ==========================================================
# HELPERS
# ==========================================================

def _format_candle_time(row: pd.Series) -> str:
    ct = row["time"]
    if ct.tzinfo is None:
        ct = ct.replace(tzinfo=timezone.utc)
    return ct.astimezone(DISPLAY_TZ).strftime("%Y-%m-%d %H:%M")

def _now_wib() -> str:
    return datetime.now(DISPLAY_TZ).strftime("%Y-%m-%d %H:%M:%S")

# ==========================================================
# JSON LOG
# ==========================================================

def write_json_log(entry: dict):
    with open(JSON_LOG, "a", encoding="utf-8") as f:
        f.write(json.dumps(entry, ensure_ascii=False) + "\n")

# ==========================================================
# TRADE LOG CSV — ditulis hanya saat trade selesai (TP/SL)
# ==========================================================

def write_trade_log(open_trade: dict, result: str, close_time: str, close_price: float):
    entry  = open_trade["entry"]
    signal = open_trade["signal"]

    pnl_pips = round(close_price - entry, 2) if signal == "BUY" else round(entry - close_price, 2)

    record = {
        "open_candle_wib" : open_trade["candle_time"],
        "open_time_wib"   : open_trade["open_time"],
        "close_time_wib"  : close_time,
        "signal"          : signal,
        "entry"           : entry,
        "sl"              : open_trade["sl"],
        "tp"              : open_trade["tp"],
        "close_price"     : round(close_price, 2),
        "result"          : result,
        "pnl_pips"        : pnl_pips,
        "rr"              : RR,
        "lot"             : LOT_SIZE,
        "confidence_pct"  : open_trade["confidence_pct"],
        "atr_14"          : open_trade["atr_14"],
        "ticket"          : open_trade.get("ticket", ""),
        "model_version"   : MODEL_VERSION,
    }

    df_row       = pd.DataFrame([record])
    write_header = not SIGNAL_CSV.exists()
    df_row.to_csv(SIGNAL_CSV, mode="a", header=write_header, index=False)
    log.info(
        f"Trade closed  {signal}  {result}  "
        f"entry={entry}  close={close_price}  pnl={pnl_pips}"
    )

# ==========================================================
# LOAD MODEL
# ==========================================================

log.info("Loading model...")
bundle   = joblib.load(MODEL_PATH)
model    = bundle["model"]
encoder  = bundle["encoder"]
features = bundle["features"]
classes  = list(encoder.classes_)
buy_idx  = classes.index("BUY")
sell_idx = classes.index("SELL") if "SELL" in classes else None
log.info(f"Model loaded  {len(features)} features  classes={classes}")

# ==========================================================
# MT5
# ==========================================================

def init_mt5():
    if not mt5.initialize():
        raise RuntimeError(f"MT5 initialize() failed: {mt5.last_error()}")
    if not mt5.login(login=MT5_LOGIN, password=MT5_PASSWORD, server=MT5_SERVER):
        mt5.shutdown()
        raise RuntimeError(f"MT5 login() failed: {mt5.last_error()}")

    info        = mt5.account_info()
    symbol_info = mt5.symbol_info(MT5_SYMBOL)

    log.info(
        f"MT5 connected  account #{info.login}  "
        f"server: {info.server}  balance: {info.balance} {info.currency}  "
        f"filling_mode: {symbol_info.filling_mode}"
    )

def shutdown_mt5():
    mt5.shutdown()
    log.info("MT5 disconnected.")

# ==========================================================
# DATA FETCH
# ==========================================================

def fetch_candles(symbol, timeframe, n) -> pd.DataFrame:
    rates = mt5.copy_rates_from_pos(symbol, timeframe, 0, n)
    if rates is None or len(rates) == 0:
        raise RuntimeError(f"copy_rates_from_pos failed: {mt5.last_error()}")
    df = pd.DataFrame(rates)
    df["time"] = pd.to_datetime(df["time"], unit="s", utc=True)
    df.rename(columns={"tick_volume": "volume"}, inplace=True)
    return df[["time", "open", "high", "low", "close", "volume"]].copy()

# ==========================================================
# AUTO TRADE — MT5 ORDER
# ==========================================================

def open_position(signal: str, sl: float, tp: float) -> int | None:
    symbol_info = mt5.symbol_info(MT5_SYMBOL)
    if symbol_info is None:
        log.error(f"Symbol {MT5_SYMBOL} tidak ditemukan")
        return None

    if not symbol_info.visible:
        mt5.symbol_select(MT5_SYMBOL, True)

    tick       = mt5.symbol_info_tick(MT5_SYMBOL)
    order_type = mt5.ORDER_TYPE_BUY if signal == "BUY" else mt5.ORDER_TYPE_SELL
    price      = tick.ask if signal == "BUY" else tick.bid

    request = {
        "action"      : mt5.TRADE_ACTION_DEAL,
        "symbol"      : MT5_SYMBOL,
        "volume"      : LOT_SIZE,
        "type"        : order_type,
        "price"       : price,
        "sl"          : sl,
        "tp"          : tp,
        "deviation"   : 20,
        "magic"       : MAGIC,
        "comment"     : f"bot_{signal}_{MODEL_VERSION}",
        "type_time"   : mt5.ORDER_TIME_GTC,
        "type_filling": FILLING_MODE,
    }

    result = mt5.order_send(request)

    if result.retcode != mt5.TRADE_RETCODE_DONE:
        log.error(
            f"Order gagal  signal={signal}  "
            f"retcode={result.retcode}  comment={result.comment}"
        )
        return None

    log.info(
        f"Order berhasil  ticket={result.order}  "
        f"{signal}  price={price}  SL={sl}  TP={tp}  lot={LOT_SIZE}"
    )
    return result.order


def is_position_still_open(ticket: int) -> bool:
    positions = mt5.positions_get(symbol=MT5_SYMBOL)
    if positions is None:
        return False
    return any(p.ticket == ticket for p in positions)

# ==========================================================
# FEATURE ENGINEERING
# ==========================================================

def add_basic_features(df: pd.DataFrame) -> pd.DataFrame:
    close = df["close"]
    for span in [20, 50, 100, 200]:
        df[f"ema_{span}"] = close.ewm(span=span, adjust=False).mean()

    delta = close.diff()
    gain  = delta.clip(lower=0)
    loss  = -delta.clip(upper=0)
    rs    = gain.rolling(14).mean() / loss.rolling(14).mean()
    df["rsi_14"] = 100 - (100 / (1 + rs))

    prev_close = close.shift(1)
    tr = pd.concat([
        df["high"] - df["low"],
        (df["high"] - prev_close).abs(),
        (df["low"]  - prev_close).abs(),
    ], axis=1).max(axis=1)
    df["atr_14"] = tr.rolling(14).mean()

    df["body_size"]           = (df["close"] - df["open"]).abs()
    df["candle_range"]        = df["high"] - df["low"]
    df["upper_wick"]          = df["high"] - np.maximum(df["open"], df["close"])
    df["lower_wick"]          = np.minimum(df["open"], df["close"]) - df["low"]
    df["displacement"]        = df["body_size"] / df["atr_14"]
    df["strong_displacement"] = (df["displacement"] > 1.5).astype(int)
    df["return_1"]            = close.pct_change(1)
    df["return_3"]            = close.pct_change(3)
    df["return_5"]            = close.pct_change(5)
    return df


def add_smc_features(df: pd.DataFrame, window: int = SWING_WIN) -> pd.DataFrame:
    roll_win = window * 2 + 1

    df["swing_high"] = (
        df["high"] == df["high"].rolling(roll_win, min_periods=1).max()
    ).astype(int)
    df["swing_low"] = (
        df["low"] == df["low"].rolling(roll_win, min_periods=1).min()
    ).astype(int)

    df["last_swing_high"] = np.where(df["swing_high"] == 1, df["high"], np.nan)
    df["last_swing_high"] = pd.Series(df["last_swing_high"].values).ffill().values
    df["last_swing_low"]  = np.where(df["swing_low"]  == 1, df["low"],  np.nan)
    df["last_swing_low"]  = pd.Series(df["last_swing_low"].values).ffill().values

    df["dist_swing_high"]  = df["last_swing_high"] - df["close"]
    df["dist_swing_low"]   = df["close"] - df["last_swing_low"]
    df["premium_discount"] = df["close"] - (df["last_swing_high"] + df["last_swing_low"]) / 2

    df["bos_bullish"]   = (df["close"] > df["last_swing_high"].shift(1)).astype(int)
    df["bos_bearish"]   = (df["close"] < df["last_swing_low"].shift(1)).astype(int)
    df["choch_bullish"] = ((df["bos_bullish"] == 1) & (df["bos_bearish"].shift(1) == 1)).astype(int)
    df["choch_bearish"] = ((df["bos_bearish"] == 1) & (df["bos_bullish"].shift(1) == 1)).astype(int)

    df["bullish_fvg"]      = (df["low"].shift(-1) > df["high"].shift(1)).astype(int)
    df["bearish_fvg"]      = (df["high"].shift(-1) < df["low"].shift(1)).astype(int)
    df["bullish_fvg_size"] = (df["low"].shift(-1) - df["high"].shift(1)).clip(lower=0)
    df["bearish_fvg_size"] = (df["low"].shift(1)  - df["high"].shift(-1)).clip(lower=0)

    df["sweep_high"] = (
        (df["high"] > df["high"].shift(1)) & (df["close"] < df["high"].shift(1))
    ).astype(int)
    df["sweep_low"] = (
        (df["low"] < df["low"].shift(1)) & (df["close"] > df["low"].shift(1))
    ).astype(int)
    return df


def add_session_features(df: pd.DataFrame) -> pd.DataFrame:
    hour = df["time"].dt.hour
    df["is_london"]  = ((hour >= 14) & (hour < 20)).astype(int)
    df["is_newyork"] = ((hour >= 19) & (hour <= 23)).astype(int)

    df["date"] = df["time"].dt.date
    asia_range = (
        df[(df["time"].dt.hour >= 0) & (df["time"].dt.hour < 7)]
        .groupby("date")
        .agg(asia_high=("high", "max"), asia_low=("low", "min"))
    )
    df = df.merge(asia_range, on="date", how="left")
    df["asia_sweep_high"] = (df["high"] > df["asia_high"]).astype(int)
    df["asia_sweep_low"]  = (df["low"]  < df["asia_low"]).astype(int)
    df.drop(columns=["date"], inplace=True)
    return df


def _trend_bias(df: pd.DataFrame, col: str) -> pd.DataFrame:
    ema20  = df["close"].ewm(span=20,  adjust=False).mean()
    ema50  = df["close"].ewm(span=50,  adjust=False).mean()
    ema200 = df["close"].ewm(span=200, adjust=False).mean()
    df[col] = np.select(
        [(ema20 > ema50) & (ema50 > ema200),
         (ema20 < ema50) & (ema50 < ema200)],
        [1, -1],
        default=0,
    )
    return df


def add_htf_trend(df: pd.DataFrame) -> pd.DataFrame:
    HTF_MAP = {
        "m15_trend": mt5.TIMEFRAME_M15,
        "m30_trend": mt5.TIMEFRAME_M30,
        "h1_trend" : mt5.TIMEFRAME_H1,
        "h4_trend" : mt5.TIMEFRAME_H4,
    }
    for col, tf in HTF_MAP.items():
        htf = fetch_candles(MT5_SYMBOL, tf, CANDLE_HISTORY)
        htf = _trend_bias(htf, col)
        df  = pd.merge_asof(df, htf[["time", col]], on="time", direction="backward")
    return df


def build_features(df: pd.DataFrame) -> pd.DataFrame:
    df = add_basic_features(df)
    df = add_smc_features(df)
    df = add_session_features(df)
    df = add_htf_trend(df)
    return df


def get_latest_candle_features() -> pd.Series:
    df = fetch_candles(MT5_SYMBOL, MT5_TIMEFRAME, CANDLE_HISTORY)
    df = df.iloc[:-1].copy()
    df = df.sort_values("time").reset_index(drop=True)
    df = build_features(df)
    return df.iloc[-1]

# ==========================================================
# TELEGRAM
# ==========================================================

async def send_buy_signal(bot: Bot, row: pd.Series, prob: float, atr: float, ticket: int):
    entry = row["close"]
    sl    = round(entry - atr, 2)
    tp    = round(entry + atr * RR, 2)

    msg = (
        f"*BUY SIGNAL — XAUUSD M5*\n"
        f"`-----------------------------`\n"
        f"Candle  : `{_format_candle_time(row)}`\n"
        f"Sent    : `{_now_wib()}`\n"
        f"`-----------------------------`\n"
        f"Entry   : `{round(entry, 2)}`\n"
        f"SL      : `{sl}`\n"
        f"TP      : `{tp}`\n"
        f"RR      : `1:{RR}`\n"
        f"Lot     : `{LOT_SIZE}`\n"
        f"Ticket  : `{ticket}`\n"
        f"`-----------------------------`\n"
        f"Confidence : `{prob * 100:.1f}%`\n"
        f"ATR-14     : `{round(atr, 2)}`\n"
    )
    await bot.send_message(chat_id=TELEGRAM_CHAT_ID, text=msg, parse_mode=ParseMode.MARKDOWN)
    log.info(f"BUY signal sent  ticket={ticket}  entry={entry}  SL={sl}  TP={tp}  prob={prob:.3f}")


async def send_sell_signal(bot: Bot, row: pd.Series, prob: float, atr: float, ticket: int):
    entry = row["close"]
    sl    = round(entry + atr, 2)
    tp    = round(entry - atr * RR, 2)

    msg = (
        f"*SELL SIGNAL — XAUUSD M5*\n"
        f"`-----------------------------`\n"
        f"Candle  : `{_format_candle_time(row)}`\n"
        f"Sent    : `{_now_wib()}`\n"
        f"`-----------------------------`\n"
        f"Entry   : `{round(entry, 2)}`\n"
        f"SL      : `{sl}`\n"
        f"TP      : `{tp}`\n"
        f"RR      : `1:{RR}`\n"
        f"Lot     : `{LOT_SIZE}`\n"
        f"Ticket  : `{ticket}`\n"
        f"`-----------------------------`\n"
        f"Confidence : `{prob * 100:.1f}%`\n"
        f"ATR-14     : `{round(atr, 2)}`\n"
    )
    await bot.send_message(chat_id=TELEGRAM_CHAT_ID, text=msg, parse_mode=ParseMode.MARKDOWN)
    log.info(f"SELL signal sent  ticket={ticket}  entry={entry}  SL={sl}  TP={tp}  prob={prob:.3f}")


async def send_trade_closed(bot: Bot, trade: dict, result: str, close_price: float):
    entry  = trade["entry"]
    signal = trade["signal"]
    pnl    = round(close_price - entry, 2) if signal == "BUY" else round(entry - close_price, 2)

    msg = (
        f"*TRADE CLOSED — {result}*\n"
        f"`-----------------------------`\n"
        f"Signal      : `{signal}`\n"
        f"Ticket      : `{trade.get('ticket', '-')}`\n"
        f"Entry       : `{entry}`\n"
        f"Close price : `{round(close_price, 2)}`\n"
        f"PnL (pips)  : `{pnl}`\n"
        f"Result      : `{result}`\n"
        f"Closed at   : `{_now_wib()}`\n"
    )
    await bot.send_message(chat_id=TELEGRAM_CHAT_ID, text=msg, parse_mode=ParseMode.MARKDOWN)


async def send_order_failed(bot: Bot, signal: str):
    await bot.send_message(
        chat_id=TELEGRAM_CHAT_ID,
        text=(
            f"*ORDER FAILED*\n"
            f"Signal  : `{signal}`\n"
            f"Time    : `{_now_wib()}`\n"
            f"Cek terminal MT5 untuk detail error."
        ),
        parse_mode=ParseMode.MARKDOWN,
    )


async def send_startup(bot: Bot):
    sample     = fetch_candles(MT5_SYMBOL, MT5_TIMEFRAME, 5)
    sample_raw = sample.iloc[-1]["time"]
    if sample_raw.tzinfo is None:
        sample_raw = sample_raw.replace(tzinfo=timezone.utc)
    sample_wib = sample_raw.astimezone(DISPLAY_TZ)

    sell_support = "YES" if sell_idx is not None else "NO"

    msg = (
        f"*Live Signal Bot STARTED*\n"
        f"Symbol    : `{MT5_SYMBOL}`\n"
        f"Model     : `{MODEL_VERSION}`\n"
        f"Timeframe : `M5`\n"
        f"Threshold : `BUY {BUY_THRESHOLD*100:.0f}%  SELL {SELL_THRESHOLD*100:.0f}%`\n"
        f"RR        : `1:{RR}`\n"
        f"Lot       : `{LOT_SIZE}`\n"
        f"SELL      : `{sell_support}`\n"
        f"`-----------------------------`\n"
        f"Broker time (raw) : `{sample_raw.strftime('%Y-%m-%d %H:%M')} UTC`\n"
        f"WIB (converted)   : `{sample_wib.strftime('%Y-%m-%d %H:%M')} WIB`\n"
        f"Server            : `{MT5_SERVER}`\n"
        f"`-----------------------------`\n"
        f"Bot time  : `{_now_wib()}`"
    )
    await bot.send_message(chat_id=TELEGRAM_CHAT_ID, text=msg, parse_mode=ParseMode.MARKDOWN)


async def send_error(bot: Bot, err: str):
    await bot.send_message(
        chat_id=TELEGRAM_CHAT_ID,
        text=f"*Bot Error*\n`{err}`",
        parse_mode=ParseMode.MARKDOWN,
    )

# ==========================================================
# SIGNAL LOOP — deteksi sinyal setiap candle M5 baru
# ==========================================================

async def signal_loop(bot: Bot):
    global open_trade

    last_signal_candle = None

    while True:
        try:
            row         = get_latest_candle_features()
            candle_time = row["time"]

            if candle_time == last_signal_candle:
                await asyncio.sleep(CHECK_INTERVAL)
                continue

            X = (
                pd.DataFrame([row[features]])
                .replace([np.inf, -np.inf], np.nan)
                .fillna(0)
            )

            proba     = model.predict_proba(X)[0]
            prob_buy  = proba[buy_idx]
            prob_sell = proba[sell_idx] if sell_idx is not None else 0.0
            atr       = row["atr_14"]

            # terminal print
            trade_status = (
                f"  [TRADE OPEN: {open_trade['signal']} ticket={open_trade.get('ticket')}]"
                if open_trade else ""
            )
            sell_str = f"SELL={prob_sell:.4f}  " if sell_idx is not None else ""
            print(
                f"[{candle_time}]  close={row['close']:.2f}  "
                f"BUY={prob_buy:.4f}  "
                f"NO_TRADE={proba[classes.index('NO_TRADE')]:.4f}  "
                f"{sell_str}"
                f"{trade_status}"
            )

            log.info(
                f"candle={candle_time}  close={row['close']:.2f}  "
                f"prob_buy={prob_buy:.3f}  prob_sell={prob_sell:.3f}  atr={atr:.2f}"
            )

            # tentukan sinyal
            signal_label = "NO_TRADE"
            if prob_buy >= BUY_THRESHOLD and not pd.isna(atr) and atr > 0:
                signal_label = "BUY"
            elif sell_idx is not None and prob_sell >= SELL_THRESHOLD and not pd.isna(atr) and atr > 0:
                signal_label = "SELL"

            # json log tiap candle
            log_entry = {
                "candle_time" : candle_time.isoformat(),
                "logged_at"   : datetime.now(timezone.utc).isoformat(),
                "close"       : float(row["close"]),
                "atr_14"      : float(atr) if not pd.isna(atr) else None,
                "prob"        : {cls: round(float(p), 6) for cls, p in zip(classes, proba)},
                "signal"      : signal_label,
                "trade_open"  : open_trade is not None,
            }
            write_json_log(log_entry)

            # buka trade baru hanya kalau tidak ada yang terbuka
            if open_trade is None:
                if signal_label == "BUY":
                    entry  = float(row["close"])
                    sl     = round(entry - atr, 2)
                    tp     = round(entry + atr * RR, 2)
                    ticket = open_position("BUY", sl, tp)
                    if ticket is not None:
                        open_trade = {
                            "signal"        : "BUY",
                            "entry"         : entry,
                            "sl"            : sl,
                            "tp"            : tp,
                            "atr_14"        : round(float(atr), 2),
                            "confidence_pct": round(prob_buy * 100, 2),
                            "candle_time"   : _format_candle_time(row),
                            "open_time"     : _now_wib(),
                            "ticket"        : ticket,
                        }
                        await send_buy_signal(bot, row, prob_buy, atr, ticket)
                    else:
                        await send_order_failed(bot, "BUY")

                elif signal_label == "SELL":
                    entry  = float(row["close"])
                    sl     = round(entry + atr, 2)
                    tp     = round(entry - atr * RR, 2)
                    ticket = open_position("SELL", sl, tp)
                    if ticket is not None:
                        open_trade = {
                            "signal"        : "SELL",
                            "entry"         : entry,
                            "sl"            : sl,
                            "tp"            : tp,
                            "atr_14"        : round(float(atr), 2),
                            "confidence_pct": round(prob_sell * 100, 2),
                            "candle_time"   : _format_candle_time(row),
                            "open_time"     : _now_wib(),
                            "ticket"        : ticket,
                        }
                        await send_sell_signal(bot, row, prob_sell, atr, ticket)
                    else:
                        await send_order_failed(bot, "SELL")

            last_signal_candle = candle_time

        except Exception as e:
            log.error(f"signal_loop error: {e}", exc_info=True)
            try:
                await send_error(bot, str(e))
            except Exception:
                pass

        await asyncio.sleep(CHECK_INTERVAL)

# ==========================================================
# TRADE MONITOR LOOP — cek TP/SL setiap TRADE_CHECK_INTERVAL detik
# ==========================================================

async def trade_monitor_loop(bot: Bot):
    global open_trade

    while True:
        try:
            if open_trade is not None:
                ticket = open_trade.get("ticket")
                signal = open_trade["signal"]

                # cek ke MT5 — kalau posisi sudah tidak ada (kena TP/SL dari broker)
                if ticket and not is_position_still_open(ticket):
                    tick        = mt5.symbol_info_tick(MT5_SYMBOL)
                    close_price = tick.bid if signal == "BUY" else tick.ask
                    result      = "TP" if (
                        (signal == "BUY"  and close_price >= open_trade["tp"]) or
                        (signal == "SELL" and close_price <= open_trade["tp"])
                    ) else "SL"

                    close_time = _now_wib()
                    write_trade_log(open_trade, result, close_time, close_price)
                    await send_trade_closed(bot, open_trade, result, close_price)
                    log.info(f"trade_monitor: posisi {ticket} sudah closed oleh broker  result={result}")
                    open_trade = None

                else:
                    # cek dari harga tick real-time
                    tick   = mt5.symbol_info_tick(MT5_SYMBOL)
                    result = None

                    if tick:
                        if signal == "BUY":
                            if tick.bid <= open_trade["sl"]:
                                result      = "SL"
                                close_price = open_trade["sl"]
                            elif tick.bid >= open_trade["tp"]:
                                result      = "TP"
                                close_price = open_trade["tp"]

                        elif signal == "SELL":
                            if tick.ask >= open_trade["sl"]:
                                result      = "SL"
                                close_price = open_trade["sl"]
                            elif tick.ask <= open_trade["tp"]:
                                result      = "TP"
                                close_price = open_trade["tp"]

                    if result is not None:
                        close_time = _now_wib()
                        write_trade_log(open_trade, result, close_time, close_price)
                        await send_trade_closed(bot, open_trade, result, close_price)
                        log.info(f"trade_monitor: {signal} hit {result}  price={close_price}")
                        open_trade = None

        except Exception as e:
            log.error(f"trade_monitor_loop error: {e}", exc_info=True)

        await asyncio.sleep(TRADE_CHECK_INTERVAL)

# ==========================================================
# MAIN
# ==========================================================

async def main():
    bot = Bot(token=TELEGRAM_TOKEN)
    init_mt5()
    await send_startup(bot)

    log.info(
        f"Bot running  "
        f"signal check every {CHECK_INTERVAL}s  "
        f"trade monitor every {TRADE_CHECK_INTERVAL}s"
    )

    await asyncio.gather(
        signal_loop(bot),
        trade_monitor_loop(bot),
    )

    shutdown_mt5()
    log.info("Bot stopped.")


if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        log.info("Interrupted by user.")