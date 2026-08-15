import React, { useState, useEffect } from 'react';
import { Bell, ShieldAlert, User, LogOut, Film } from 'lucide-react';

interface NavbarProps {
  activeAlertsCount: number;
  userEmail?: string;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeAlertsCount, userEmail = 'admin@college.edu', onLogout }) => {
  const [currentTime, setCurrentTime] = useState<string>('');

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="h-16 glass-panel border-b border-slate-800 px-6 flex items-center justify-between sticky top-0 z-20">
      {/* Search / Context info */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900/60 border border-slate-800 text-xs font-mono text-cyan-400">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
          <span>LIVE CAMPUS SURVEILLANCE FEED</span>
        </div>
        <span className="text-xs text-slate-500 font-mono hidden md:inline">{currentTime}</span>
      </div>

      {/* Action items */}
      <div className="flex items-center gap-4">
        {/* Active Alerts Pill */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-semibold">
          <ShieldAlert className="w-4 h-4 animate-bounce" />
          <span>{activeAlertsCount} Active Alerts</span>
        </div>

        {/* User Account Menu */}
        <div className="flex items-center gap-3 pl-3 border-l border-slate-800">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-cyan-600 to-blue-600 flex items-center justify-center text-slate-950 font-bold text-xs">
            <User className="w-4 h-4 stroke-[2.5]" />
          </div>
          <div className="hidden lg:block text-left">
            <div className="text-xs font-semibold text-slate-200">Security Officer</div>
            <div className="text-[10px] text-slate-400">{userEmail}</div>
          </div>

          <button
            onClick={onLogout}
            title="Log Out"
            className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800/60 transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
