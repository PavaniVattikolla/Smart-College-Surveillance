import React from 'react';
import { AlertTriangle, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { EventItem } from '../types';

interface AlertBannerProps {
  events: EventItem[];
  onAcknowledge?: (id: number) => void;
}

export const AlertBanner: React.FC<AlertBannerProps> = ({ events, onAcknowledge }) => {
  const activeAlerts = events.filter((e) => e.severity !== 'LOW' && e.status === 'NEW');

  if (activeAlerts.length === 0) return null;

  const latest = activeAlerts[0];

  return (
    <div className="bg-gradient-to-r from-rose-950/80 via-slate-900 to-amber-950/80 border border-rose-500/40 rounded-2xl p-4 mb-6 shadow-xl flex items-center justify-between animate-pulse">
      <div className="flex items-center gap-3.5">
        <div className="p-2.5 rounded-xl bg-rose-500/20 text-rose-400">
          <ShieldAlert className="w-6 h-6 stroke-[2.5]" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-rose-400 uppercase tracking-wider">
              {latest.severity} SEVERITY ALERT
            </span>
            <span className="text-xs text-slate-400 font-mono">
              {new Date(latest.timestamp).toLocaleTimeString()}
            </span>
          </div>
          <p className="text-sm font-semibold text-slate-100 mt-0.5">{latest.description}</p>
        </div>
      </div>

      {onAcknowledge && (
        <button
          onClick={() => onAcknowledge(latest.id)}
          className="px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-slate-950 font-bold text-xs flex items-center gap-2 transition-colors shadow-lg shadow-rose-500/20"
        >
          <CheckCircle2 className="w-4 h-4" />
          Acknowledge
        </button>
      )}
    </div>
  );
};
