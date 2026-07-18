import { useState, FormEvent } from 'react';
import { 
  Bell, 
  BellOff, 
  Plus, 
  Trash2, 
  TrendingUp, 
  TrendingDown, 
  ShieldAlert,
  Activity,
  CheckCircle2
} from 'lucide-react';
import { AlertRule, AlertTrigger } from '../types';

interface AlertsTabProps {
  alertsRules: AlertRule[];
  alertsTriggers: AlertTrigger[];
  onAddRule: (rule: Omit<AlertRule, 'id' | 'createdAt'>) => void;
  onToggleRule: (id: string) => void;
  onDeleteRule: (id: string) => void;
  onClearTriggers: () => void;
}

export default function AlertsTab({
  alertsRules,
  alertsTriggers,
  onAddRule,
  onToggleRule,
  onDeleteRule,
  onClearTriggers
}: AlertsTabProps) {
  const [newRuleSymbol, setNewRuleSymbol] = useState('XAUUSD');
  const [newRuleType, setNewRuleType] = useState<'ABOVE' | 'BELOW'>('ABOVE');
  const [newRulePrice, setNewRulePrice] = useState(2180.00);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onAddRule({
      symbol: newRuleSymbol,
      type: newRuleType,
      targetPrice: newRulePrice,
      isActive: true
    });
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-white mb-2">System Price Alerts</h2>
          <p className="text-[#888888] text-sm max-w-2xl leading-relaxed">
            Configure price alarms on commodity and crypto assets. Receive mock sound and telemetry log triggers when real-time feeds breach thresholds.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Configure New Alert Rule form panel */}
        <div className="lg:col-span-4 bg-[#0A0A0A] border border-border-dim rounded-lg p-6 h-fit">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-5 flex items-center gap-2">
            <Bell size={16} />
            <span>Create Price Alarm</span>
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block text-[#888888] uppercase tracking-wider mb-1.5 font-medium">Select Ticker Asset</label>
              <select 
                value={newRuleSymbol} 
                onChange={(e) => setNewRuleSymbol(e.target.value)}
                className="w-full bg-[#111111] border border-border-dim rounded px-3 py-2 font-mono text-white focus:border-white outline-none"
              >
                <option value="XAUUSD">XAUUSD (Gold)</option>
                <option value="BTCUSD">BTCUSD (Bitcoin)</option>
                <option value="ETHUSD">ETHUSD (Ethereum)</option>
                <option value="GBPUSD">GBPUSD</option>
                <option value="EURUSD">EURUSD</option>
                <option value="SOLUSD">SOLUSD</option>
              </select>
            </div>

            <div>
              <label className="block text-[#888888] uppercase tracking-wider mb-1.5 font-medium">Condition</label>
              <div className="grid grid-cols-2 gap-1.5 bg-[#111111] p-1 border border-border-dim rounded">
                <button
                  type="button"
                  onClick={() => setNewRuleType('ABOVE')}
                  className={`py-1 rounded font-mono font-bold transition-all cursor-pointer ${
                    newRuleType === 'ABOVE' 
                      ? 'bg-white text-black font-bold' 
                      : 'text-[#888888] hover:text-white'
                  }`}
                >
                  ABOVE (&gt;)
                </button>
                <button
                  type="button"
                  onClick={() => setNewRuleType('BELOW')}
                  className={`py-1 rounded font-mono font-bold transition-all cursor-pointer ${
                    newRuleType === 'BELOW' 
                      ? 'bg-white text-black font-bold' 
                      : 'text-[#888888] hover:text-white'
                  }`}
                >
                  BELOW (&lt;)
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[#888888] uppercase tracking-wider mb-1.5 font-medium">Trigger Target Price ($)</label>
              <input 
                type="number" 
                step="0.01"
                required
                value={newRulePrice}
                onChange={(e) => setNewRulePrice(parseFloat(e.target.value) || 0)}
                className="w-full bg-[#111111] border border-border-dim rounded px-3 py-2 font-mono text-white focus:border-white outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-white text-black font-bold py-2.5 rounded hover:bg-neutral-200 transition-all active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2"
            >
              <Plus size={14} />
              <span>Arm Alert Rule</span>
            </button>
          </form>
        </div>

        {/* Active alert rules list column */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-[#0A0A0A] border border-border-dim rounded-lg p-6">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center justify-between">
              <span>Armed Alert Rules</span>
              <span className="text-[10px] font-mono text-[#888888]">
                {alertsRules.filter(r => r.isActive).length} Active rules
              </span>
            </h3>

            <div className="divide-y divide-border-dim/30">
              {alertsRules.length > 0 ? (
                alertsRules.map((rule) => (
                  <div key={rule.id} className="flex items-center justify-between py-4 group">
                    <div className="flex items-center gap-4">
                      <div className={`p-2 rounded bg-[#111111] border border-border-dim text-white`}>
                        <Bell size={16} className={rule.isActive ? 'text-white' : 'text-[#666666]'} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-white">{rule.symbol}</span>
                          <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded flex items-center gap-1 ${
                            rule.type === 'ABOVE' 
                              ? 'bg-profit/10 text-profit' 
                              : 'bg-loss/10 text-loss'
                          }`}>
                            {rule.type === 'ABOVE' ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                            <span>{rule.type}</span>
                          </span>
                        </div>
                        <p className="font-mono text-[11px] text-[#888888] mt-0.5">
                          Target threshold: <span className="text-white font-bold">${rule.targetPrice.toLocaleString()}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => onToggleRule(rule.id)}
                        className={`px-2.5 py-1 text-[10px] font-mono font-bold border rounded transition-all cursor-pointer ${
                          rule.isActive 
                            ? 'bg-[#111111] text-white border-white' 
                            : 'bg-transparent text-[#666666] border-border-dim'
                        }`}
                      >
                        {rule.isActive ? 'ARMED' : 'PAUSED'}
                      </button>

                      <button
                        onClick={() => onDeleteRule(rule.id)}
                        className="text-[#888888] hover:text-loss transition-colors p-1"
                        title="Delete Alert"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center text-[#888888] text-sm">
                  No price alarms configured. Use the panel on the left to set one.
                </div>
              )}
            </div>
          </div>

          {/* Alert trigger logs dashboard */}
          <div className="bg-[#0A0A0A] border border-border-dim rounded-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <ShieldAlert size={16} className="text-warning" />
                <span>Alert Trigger Log History</span>
              </h3>
              {alertsTriggers.length > 0 && (
                <button
                  onClick={onClearTriggers}
                  className="text-[10px] text-[#888888] hover:text-white font-mono underline cursor-pointer"
                >
                  Clear History
                </button>
              )}
            </div>

            <div className="flex flex-col gap-2.5 max-h-[190px] overflow-y-auto pr-1">
              {alertsTriggers.length > 0 ? (
                alertsTriggers.map((trig) => (
                  <div 
                    key={trig.id} 
                    className="flex items-center gap-4 py-3 px-4 bg-[#0e0e0e] border border-border-dim rounded text-xs"
                  >
                    <span className="font-mono text-[#888888]">{trig.timestamp}</span>
                    <span className="text-warning">
                      <ShieldAlert size={14} />
                    </span>
                    <span className="text-[#c4c7c8] flex-1">
                      {trig.message}
                    </span>
                    <span className="font-mono font-bold text-white text-[11px] bg-[#111111] px-2 py-0.5 rounded border border-border-dim">
                      ${trig.price.toLocaleString()}
                    </span>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center text-[#888888] text-xs font-mono">
                  No price breach trigger records. Feeds are stable.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
