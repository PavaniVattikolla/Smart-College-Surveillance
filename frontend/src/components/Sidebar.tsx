import React from 'react';
import { NavLink } from 'react-router-dom';
import { Shield, LayoutDashboard, Video, Camera, BellRing, BarChart3, Settings } from 'lucide-react';

export const Sidebar: React.FC = () => {
  const navItems = [
    { label: 'Overview', path: '/', icon: LayoutDashboard },
    { label: 'Live Surveillance', path: '/surveillance', icon: Video },
    { label: 'Camera Manager', path: '/cameras', icon: Camera },
    { label: 'Security Events', path: '/events', icon: BellRing },
    { label: 'Analytics & Trends', path: '/analytics', icon: BarChart3 },
    { label: 'System Settings', path: '/settings', icon: Settings },
  ];

  return (
    <aside className="w-64 glass-panel border-r border-slate-800 flex flex-col h-screen sticky top-0 z-30">
      {/* Brand Header */}
      <div className="p-5 flex items-center gap-3 border-b border-slate-800/60">
        <div className="p-2.5 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 text-black shadow-lg shadow-cyan-500/20">
          <Shield className="w-6 h-6 stroke-[2.5]" />
        </div>
        <div>
          <h1 className="font-bold text-slate-100 text-base leading-tight">AEGIS SURVEILLANCE</h1>
          <p className="text-[11px] text-cyan-400 font-mono tracking-wider">AI COLLEGE SECURITY</p>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 shadow-inner'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
              }`
            }
          >
            <item.icon className="w-5 h-5" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer System Status Badge */}
      <div className="p-4 border-t border-slate-800/60">
        <div className="bg-slate-900/80 rounded-xl p-3.5 border border-slate-800 flex items-center gap-3">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
          </span>
          <div>
            <div className="text-xs font-semibold text-slate-200">AI ENGINE ONLINE</div>
            <div className="text-[10px] text-slate-400 font-mono">YOLOv8 + ByteTrack 30FPS</div>
          </div>
        </div>
      </div>
    </aside>
  );
};
