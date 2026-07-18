import { 
  LayoutDashboard, 
  Briefcase, 
  LineChart, 
  FileText, 
  Bell, 
  Settings, 
  User 
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  pendingAlertsCount: number;
}

export default function Sidebar({ activeTab, setActiveTab, pendingAlertsCount }: SidebarProps) {
  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'accounts', label: 'Accounts', icon: Briefcase },
    { id: 'analytics', label: 'Analytics', icon: LineChart },
    { id: 'logs', label: 'Logs', icon: FileText },
    { id: 'alerts', label: 'Alerts', icon: Bell, badgeCount: pendingAlertsCount },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside className="h-screen w-64 fixed left-0 top-0 border-r border-border-dim bg-black flex flex-col gap-2 p-4 z-50">
      <div className="mb-8 px-4 py-2">
        <h1 className="text-2xl font-sans font-bold text-white tracking-tight">Crackers</h1>
        <p className="text-[#888888] font-mono text-[10px] tracking-widest uppercase mt-0.5">Trading Terminal</p>
      </div>

      <nav className="flex flex-col gap-1 flex-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center justify-between w-full px-4 py-2.5 rounded-lg font-sans text-sm transition-all duration-150 active:scale-[0.98] ${
                isActive
                  ? 'bg-[#111111] text-white font-medium border border-border-dim'
                  : 'text-[#888888] hover:bg-[#0A0A0A] hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon size={18} className={isActive ? 'text-white' : 'text-[#888888]'} />
                <span>{item.label}</span>
              </div>
              {item.badgeCount && item.badgeCount > 0 ? (
                <span className="bg-loss text-white font-mono text-[10px] px-1.5 py-0.5 rounded-full font-bold">
                  {item.badgeCount}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      <div className="mt-auto p-4 flex items-center gap-3 border-t border-border-dim">
        <div className="w-9 h-9 rounded-full overflow-hidden border border-border-dim bg-[#111111] flex items-center justify-center">
          <img 
            className="w-full h-full object-cover" 
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuDvEMg_oQdqn70025Yfd9-v1icD3SIdettKSPAnP0yzAvrlwJj05vWY-jytxv0xpP_aXClirV-rwD5HzIdbLVbsvk8CuL0PazBgQC8YEB9ABnY28nQWlo57uisLV9Lp8Wnsuau8sf5Jzmg4uP4YOy0wG3yRbd9WLkswvyg7LpY7px4HPYBMHkSZL1Nuqdx59Ved3Y2eJin3pHhLQRGbXQoFGttT4-LzQbW-jHlshqQqbL0E1ZeRnw7cng" 
            alt="Alex Rivera Portrait"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="flex flex-col min-w-0">
          <p className="font-sans text-sm text-white font-bold truncate">Alex Rivera</p>
          <p className="text-[10px] text-[#888888] font-mono tracking-tight uppercase truncate">VIP_MEMBER_92</p>
        </div>
      </div>
    </aside>
  );
}
