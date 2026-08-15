import React from 'react';
import { Users, LogIn, LogOut, ShieldAlert, Camera as CameraIcon, ArrowUpRight } from 'lucide-react';
import { AnalyticsSummary, EventItem, Camera } from '../types';
import { StatCard } from '../components/StatCard';
import { LivePlayer } from '../components/LivePlayer';
import { AlertBanner } from '../components/AlertBanner';
import { Link } from 'react-router-dom';

interface DashboardProps {
  summary: AnalyticsSummary | null;
  events: EventItem[];
  cameras: Camera[];
  onAcknowledgeEvent: (id: number) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  summary,
  events,
  cameras,
  onAcknowledgeEvent
}) => {
  const recentEvents = events.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Top Title Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-100 tracking-tight">Executive Security Overview</h2>
          <p className="text-xs text-slate-400">Real-Time College Surveillance & Intelligent Video Analytics</p>
        </div>
      </div>

      {/* Real-time Alert Ticker */}
      <AlertBanner events={events} onAcknowledge={onAcknowledgeEvent} />

      {/* KPI Stat Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Current Occupancy"
          value={summary?.current_occupancy ?? 32}
          subtitle="Active persons detected"
          icon={Users}
          colorTheme="cyan"
        />
        <StatCard
          title="Entries Today"
          value={summary?.total_entries_today ?? 245}
          subtitle="Virtual line crossings"
          icon={LogIn}
          colorTheme="emerald"
        />
        <StatCard
          title="Exits Today"
          value={summary?.total_exits_today ?? 213}
          subtitle="Virtual line crossings"
          icon={LogOut}
          colorTheme="amber"
        />
        <StatCard
          title="Active Security Alerts"
          value={summary?.active_alerts_count ?? 2}
          subtitle="Require administrator review"
          icon={ShieldAlert}
          colorTheme="rose"
        />
      </div>

      {/* Main Content Grid: Live Stream & Recent Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Live Stream Feed (2 cols) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <CameraIcon className="w-4 h-4 text-cyan-400" />
              Primary Surveillance Feed
            </h3>
            <Link to="/surveillance" className="text-xs text-cyan-400 hover:text-cyan-300 font-medium flex items-center gap-1">
              View Fullscreen Stream <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <LivePlayer cameraId={1} cameraName="Main Entrance Hall" location="Academic Block A" />
        </div>

        {/* Sidebar Panel: Recent Security Events & Camera Status */}
        <div className="space-y-6">
          {/* Recent Events Card */}
          <div className="glass-panel rounded-2xl border border-slate-800 p-5 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Recent Events</h3>
              <Link to="/events" className="text-xs text-cyan-400 hover:underline">View All</Link>
            </div>

            <div className="space-y-3">
              {recentEvents.map((ev) => (
                <div key={ev.id} className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-xs flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${ev.severity === 'HIGH' ? 'bg-rose-500' : ev.severity === 'MEDIUM' ? 'bg-amber-500' : 'bg-cyan-500'}`}></span>
                      <span className="font-semibold text-slate-200">{ev.event_type.replace('_', ' ')}</span>
                    </div>
                    <p className="text-slate-400 text-[11px] mt-1 line-clamp-1">{ev.description}</p>
                    <span className="text-[10px] text-slate-500 font-mono mt-1 block">{new Date(ev.timestamp).toLocaleTimeString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Connected Cameras Card */}
          <div className="glass-panel rounded-2xl border border-slate-800 p-5 shadow-xl">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider mb-3">Camera Status</h3>
            <div className="space-y-2.5">
              {cameras.slice(0, 3).map((cam) => (
                <div key={cam.id} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900/40 border border-slate-800/80 text-xs">
                  <div>
                    <div className="font-semibold text-slate-200">{cam.name}</div>
                    <div className="text-[10px] text-slate-400">{cam.location}</div>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${cam.status === 'ONLINE' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-slate-800 text-slate-400'}`}>
                    {cam.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
