import React, { useState, useEffect } from 'react';
import { 
  Settings, 
  Check, 
  Sliders, 
  ShieldAlert, 
  Send, 
  Activity, 
  SlidersHorizontal,
  Bell
} from 'lucide-react';

interface SettingsTabProps {
  // Keeping interface simple and self-contained
}

export default function SettingsTab({}: SettingsTabProps) {
  // State for all 16 requested config fields with persistent localStorage backing
  const [isActive, setIsActive] = useState<boolean>(() => {
    const saved = localStorage.getItem('cfg_isActive');
    return saved !== null ? saved === 'true' : true;
  });

  const [allowedSessions, setAllowedSessions] = useState<string>(() => {
    return localStorage.getItem('cfg_allowedSessions') || 'London, New York';
  });

  const [atrSlMultiplier, setAtrSlMultiplier] = useState<number>(() => {
    return Number(localStorage.getItem('cfg_atrSlMultiplier')) || 1.5;
  });

  const [atrTpMultiplier, setAtrTpMultiplier] = useState<number>(() => {
    return Number(localStorage.getItem('cfg_atrTpMultiplier')) || 3.0;
  });

  const [confidenceThreshold, setConfidenceThreshold] = useState<number>(() => {
    return Number(localStorage.getItem('cfg_confidenceThreshold')) || 75;
  });

  const [ddResumePercent, setDdResumePercent] = useState<number>(() => {
    return Number(localStorage.getItem('cfg_ddResumePercent')) || 2.0;
  });

  const [ddTier1Percent, setDdTier1Percent] = useState<number>(() => {
    return Number(localStorage.getItem('cfg_ddTier1Percent')) || 3.0;
  });

  const [ddTier2Percent, setDdTier2Percent] = useState<number>(() => {
    return Number(localStorage.getItem('cfg_ddTier2Percent')) || 5.0;
  });

  const [ddTier3Percent, setDdTier3Percent] = useState<number>(() => {
    return Number(localStorage.getItem('cfg_ddTier3Percent')) || 8.0;
  });

  const [maxDailyTrades, setMaxDailyTrades] = useState<number>(() => {
    return Number(localStorage.getItem('cfg_maxDailyTrades')) || 5;
  });

  const [maxLotSize, setMaxLotSize] = useState<number>(() => {
    return Number(localStorage.getItem('cfg_maxLotSize')) || 2.0;
  });

  const [minRR, setMinRR] = useState<number>(() => {
    return Number(localStorage.getItem('cfg_minRR')) || 2.0;
  });

  const [riskPerTrade, setRiskPerTrade] = useState<number>(() => {
    return Number(localStorage.getItem('cfg_riskPerTrade')) || 1.5;
  });

  const [sendTelegram, setSendTelegram] = useState<boolean>(() => {
    const saved = localStorage.getItem('cfg_sendTelegram');
    return saved !== null ? saved === 'true' : false;
  });

  const [telegramChatId, setTelegramChatId] = useState<string>(() => {
    return localStorage.getItem('cfg_telegramChatId') || '-100123456789';
  });

  const [telegramToken, setTelegramToken] = useState<string>(() => {
    return localStorage.getItem('cfg_telegramToken') || '';
  });

  const [showSavedMessage, setShowSavedMessage] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Save all to localStorage
    localStorage.setItem('cfg_isActive', String(isActive));
    localStorage.setItem('cfg_allowedSessions', allowedSessions);
    localStorage.setItem('cfg_atrSlMultiplier', String(atrSlMultiplier));
    localStorage.setItem('cfg_atrTpMultiplier', String(atrTpMultiplier));
    localStorage.setItem('cfg_confidenceThreshold', String(confidenceThreshold));
    localStorage.setItem('cfg_ddResumePercent', String(ddResumePercent));
    localStorage.setItem('cfg_ddTier1Percent', String(ddTier1Percent));
    localStorage.setItem('cfg_ddTier2Percent', String(ddTier2Percent));
    localStorage.setItem('cfg_ddTier3Percent', String(ddTier3Percent));
    localStorage.setItem('cfg_maxDailyTrades', String(maxDailyTrades));
    localStorage.setItem('cfg_maxLotSize', String(maxLotSize));
    localStorage.setItem('cfg_minRR', String(minRR));
    localStorage.setItem('cfg_riskPerTrade', String(riskPerTrade));
    localStorage.setItem('cfg_sendTelegram', String(sendTelegram));
    localStorage.setItem('cfg_telegramChatId', telegramChatId);
    localStorage.setItem('cfg_telegramToken', telegramToken);

    setShowSavedMessage(true);
    setTimeout(() => {
      setShowSavedMessage(false);
    }, 4000);
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="border-b border-border-dim pb-3 mb-6">
        <h2 className="text-2xl font-bold text-white mb-2">System Config Settings</h2>
        <p className="text-[#888888] text-sm">
          Configure active limits, ATR indicators, risk multipliers, drawdown tiers, and execution notifications.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Save confirmation banner */}
        {showSavedMessage && (
          <div className="bg-profit/10 border border-profit/30 rounded-lg p-4 flex items-center gap-3 text-profit text-xs animate-fade-in">
            <Check size={18} className="shrink-0" />
            <div>
              <span className="font-bold block">CONFIGURATION SYNCHRONIZED</span>
              <span>All 16 parameter fields successfully updated and written to local database registry.</span>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
          
          {/* Card 1: System State & Session Allowed Controls */}
          <div className="bg-[#0A0A0A] border border-border-dim rounded-lg p-5 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Activity size={16} />
              <span>General & Execution Settings</span>
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-[#888888] uppercase tracking-wider mb-2 font-medium">System Status (isActive)</label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsActive(true)}
                    className={`flex-1 py-2 rounded text-xs font-mono font-bold border transition-all cursor-pointer ${
                      isActive 
                        ? 'bg-profit/10 text-profit border-profit/30' 
                        : 'border-border-dim text-[#888888]'
                    }`}
                  >
                    ACTIVE (LIVE)
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsActive(false)}
                    className={`flex-1 py-2 rounded text-xs font-mono font-bold border transition-all cursor-pointer ${
                      !isActive 
                        ? 'bg-loss/10 text-loss border-loss/30' 
                        : 'border-border-dim text-[#888888]'
                    }`}
                  >
                    PAUSED
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[#888888] uppercase tracking-wider mb-1.5 font-medium">Allowed Sessions</label>
                <input 
                  type="text" 
                  value={allowedSessions}
                  onChange={(e) => setAllowedSessions(e.target.value)}
                  placeholder="e.g. London, New York"
                  required
                  className="w-full bg-[#111111] border border-border-dim rounded px-3 py-2 text-xs font-sans text-white focus:border-white outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#888888] uppercase tracking-wider mb-1.5 font-medium">Max Daily Trades</label>
                  <input 
                    type="number" 
                    min="1"
                    max="100"
                    value={maxDailyTrades}
                    onChange={(e) => setMaxDailyTrades(parseInt(e.target.value) || 0)}
                    required
                    className="w-full bg-[#111111] border border-border-dim rounded px-3 py-2 text-xs font-mono text-white focus:border-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[#888888] uppercase tracking-wider mb-1.5 font-medium">Confidence Threshold (%)</label>
                  <input 
                    type="number" 
                    min="1"
                    max="100"
                    value={confidenceThreshold}
                    onChange={(e) => setConfidenceThreshold(parseInt(e.target.value) || 0)}
                    required
                    className="w-full bg-[#111111] border border-border-dim rounded px-3 py-2 text-xs font-mono text-white focus:border-white outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Sizing & Profit Goals */}
          <div className="bg-[#0A0A0A] border border-border-dim rounded-lg p-5 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Sliders size={16} />
              <span>Risk Management & Sizing</span>
            </h3>

            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-[#888888] uppercase tracking-wider mb-1.5 font-medium">Risk Per Trade (%)</label>
                  <input 
                    type="number" 
                    step="0.1"
                    min="0.1"
                    max="10"
                    value={riskPerTrade}
                    onChange={(e) => setRiskPerTrade(parseFloat(e.target.value) || 0)}
                    required
                    className="w-full bg-[#111111] border border-border-dim rounded px-3 py-2 text-xs font-mono text-white focus:border-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[#888888] uppercase tracking-wider mb-1.5 font-medium">Max Lot Size</label>
                  <input 
                    type="number" 
                    step="0.01"
                    min="0.01"
                    max="50"
                    value={maxLotSize}
                    onChange={(e) => setMaxLotSize(parseFloat(e.target.value) || 0)}
                    required
                    className="w-full bg-[#111111] border border-border-dim rounded px-3 py-2 text-xs font-mono text-white focus:border-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[#888888] uppercase tracking-wider mb-1.5 font-medium">Min R:R Ratio</label>
                  <input 
                    type="number" 
                    step="0.1"
                    min="0.5"
                    max="20"
                    value={minRR}
                    onChange={(e) => setMinRR(parseFloat(e.target.value) || 0)}
                    required
                    className="w-full bg-[#111111] border border-border-dim rounded px-3 py-2 text-xs font-mono text-white focus:border-white outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2 border-t border-border-dim/40">
                <div>
                  <label className="block text-[#888888] uppercase tracking-wider mb-1.5 font-medium">ATR SL Multiplier</label>
                  <input 
                    type="number" 
                    step="0.1"
                    min="0.5"
                    max="10"
                    value={atrSlMultiplier}
                    onChange={(e) => setAtrSlMultiplier(parseFloat(e.target.value) || 0)}
                    required
                    className="w-full bg-[#111111] border border-border-dim rounded px-3 py-2 text-xs font-mono text-white focus:border-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[#888888] uppercase tracking-wider mb-1.5 font-medium">ATR TP Multiplier</label>
                  <input 
                    type="number" 
                    step="0.1"
                    min="0.5"
                    max="10"
                    value={atrTpMultiplier}
                    onChange={(e) => setAtrTpMultiplier(parseFloat(e.target.value) || 0)}
                    required
                    className="w-full bg-[#111111] border border-border-dim rounded px-3 py-2 text-xs font-mono text-white focus:border-white outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Card 3: Drawdown Management & Tier Triggers */}
          <div className="bg-[#0A0A0A] border border-border-dim rounded-lg p-5 space-y-4 md:col-span-2">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <ShieldAlert size={16} />
              <span>Drawdown (DD) Control & Risk Tiers</span>
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-[#888888] uppercase tracking-wider mb-1.5 font-medium">DD Resume (%)</label>
                <input 
                  type="number" 
                  step="0.1"
                  min="0.1"
                  max="10"
                  value={ddResumePercent}
                  onChange={(e) => setDdResumePercent(parseFloat(e.target.value) || 0)}
                  required
                  className="w-full bg-[#111111] border border-border-dim rounded px-3 py-2 text-xs font-mono text-white focus:border-white outline-none"
                />
                <span className="text-[10px] text-[#555555] block mt-1">Level to auto-resume execution</span>
              </div>

              <div>
                <label className="block text-warning uppercase tracking-wider mb-1.5 font-medium">DD Tier 1 (%)</label>
                <input 
                  type="number" 
                  step="0.1"
                  min="0.1"
                  max="20"
                  value={ddTier1Percent}
                  onChange={(e) => setDdTier1Percent(parseFloat(e.target.value) || 0)}
                  required
                  className="w-full bg-[#111111] border border-warning/30 rounded px-3 py-2 text-xs font-mono text-white focus:border-white outline-none"
                />
                <span className="text-[10px] text-[#555555] block mt-1">Slight size scaling trigger</span>
              </div>

              <div>
                <label className="block text-[#ff5555] uppercase tracking-wider mb-1.5 font-medium">DD Tier 2 (%)</label>
                <input 
                  type="number" 
                  step="0.1"
                  min="0.1"
                  max="30"
                  value={ddTier2Percent}
                  onChange={(e) => setDdTier2Percent(parseFloat(e.target.value) || 0)}
                  required
                  className="w-full bg-[#111111] border-[#ff5555]/30 rounded px-3 py-2 text-xs font-mono text-white focus:border-white outline-none"
                />
                <span className="text-[10px] text-[#555555] block mt-1">Moderate size scaling trigger</span>
              </div>

              <div>
                <label className="block text-loss uppercase tracking-wider mb-1.5 font-medium">DD Tier 3 (%)</label>
                <input 
                  type="number" 
                  step="0.1"
                  min="0.1"
                  max="50"
                  value={ddTier3Percent}
                  onChange={(e) => setDdTier3Percent(parseFloat(e.target.value) || 0)}
                  required
                  className="w-full bg-[#111111] border-loss/30 rounded px-3 py-2 text-xs font-mono text-white focus:border-white outline-none"
                />
                <span className="text-[10px] text-[#555555] block mt-1">Force stop & safety lock trigger</span>
              </div>
            </div>
          </div>

          {/* Card 4: Telegram Notification Parameters */}
          <div className="bg-[#0A0A0A] border border-border-dim rounded-lg p-5 space-y-4 md:col-span-2">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Send size={16} />
              <span>Telegram Alerts & Routing Setup</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
              <div className="md:col-span-3">
                <label className="block text-[#888888] uppercase tracking-wider mb-2 font-medium">Send Telegram Logs</label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setSendTelegram(true)}
                    className={`flex-1 py-2 rounded text-xs font-mono font-bold border transition-all cursor-pointer ${
                      sendTelegram 
                        ? 'bg-profit/10 text-profit border-profit/30' 
                        : 'border-border-dim text-[#888888]'
                    }`}
                  >
                    ENABLED
                  </button>
                  <button
                    type="button"
                    onClick={() => setSendTelegram(false)}
                    className={`flex-1 py-2 rounded text-xs font-mono font-bold border transition-all cursor-pointer ${
                      !sendTelegram 
                        ? 'bg-white/5 text-[#888888] border-border-dim' 
                        : 'border-border-dim text-[#888888]'
                    }`}
                  >
                    DISABLED
                  </button>
                </div>
              </div>

              <div className="md:col-span-4">
                <label className="block text-[#888888] uppercase tracking-wider mb-1.5 font-medium">Telegram Chat ID</label>
                <input 
                  type="text" 
                  value={telegramChatId}
                  onChange={(e) => setTelegramChatId(e.target.value)}
                  placeholder="e.g. -100123456789"
                  disabled={!sendTelegram}
                  className="w-full bg-[#111111] border border-border-dim rounded px-3 py-2 text-xs font-mono text-white focus:border-white outline-none disabled:opacity-40"
                />
              </div>

              <div className="md:col-span-5">
                <label className="block text-[#888888] uppercase tracking-wider mb-1.5 font-medium">Telegram Bot Token</label>
                <input 
                  type="password" 
                  value={telegramToken}
                  onChange={(e) => setTelegramToken(e.target.value)}
                  placeholder="e.g. 718392019:AAEf..."
                  disabled={!sendTelegram}
                  className="w-full bg-[#111111] border border-border-dim rounded px-3 py-2 text-xs font-mono text-white focus:border-white outline-none disabled:opacity-40"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <button
            type="submit"
            className="bg-white text-black hover:bg-neutral-200 active:scale-95 transition-all text-xs font-sans font-bold px-6 py-3 rounded-lg cursor-pointer"
          >
            SAVE CONFIGURATION
          </button>
        </div>
      </form>
    </div>
  );
}
