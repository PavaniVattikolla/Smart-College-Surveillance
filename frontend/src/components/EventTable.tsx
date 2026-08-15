import React, { useState } from 'react';
import { EventItem } from '../types';
import { Search, Filter, ShieldAlert, Check, CheckCheck, Clock } from 'lucide-react';

interface EventTableProps {
  events: EventItem[];
  onStatusChange: (id: number, status: 'ACKNOWLEDGED' | 'RESOLVED') => void;
}

export const EventTable: React.FC<EventTableProps> = ({ events, onStatusChange }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [severityFilter, setSeverityFilter] = useState<string>('ALL');

  const filteredEvents = events.filter((ev) => {
    const matchesSearch =
      ev.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ev.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ev.event_type.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesSeverity = severityFilter === 'ALL' || ev.severity === severityFilter;

    return matchesSearch && matchesSeverity;
  });

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'HIGH':
        return 'bg-rose-500/10 border-rose-500/30 text-rose-400';
      case 'MEDIUM':
        return 'bg-amber-500/10 border-amber-500/30 text-amber-400';
      default:
        return 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'RESOLVED':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
      case 'ACKNOWLEDGED':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      default:
        return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
    }
  };

  return (
    <div className="glass-panel rounded-2xl border border-slate-800 p-5 shadow-xl">
      {/* Controls Bar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-5">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Search events, locations..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900/80 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="bg-slate-900/80 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-cyan-500"
          >
            <option value="ALL">All Severities</option>
            <option value="HIGH">High (Restricted Breach)</option>
            <option value="MEDIUM">Medium (Crowd Threshold)</option>
            <option value="LOW">Low (Entry / Exit)</option>
          </select>
        </div>
      </div>

      {/* Table Container */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-slate-900/60 uppercase font-mono text-[11px] text-slate-400 border-b border-slate-800">
            <tr>
              <th className="py-3 px-4">Timestamp</th>
              <th className="py-3 px-4">Event Type</th>
              <th className="py-3 px-4">Location</th>
              <th className="py-3 px-4">Tracking ID</th>
              <th className="py-3 px-4">Severity</th>
              <th className="py-3 px-4">Description</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {filteredEvents.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-slate-500 font-mono">
                  No security events found matching criteria.
                </td>
              </tr>
            ) : (
              filteredEvents.map((ev) => (
                <tr key={ev.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="py-3.5 px-4 font-mono text-slate-400 whitespace-nowrap">
                    {new Date(ev.timestamp).toLocaleString()}
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-slate-200 whitespace-nowrap">
                    {ev.event_type.replace('_', ' ')}
                  </td>
                  <td className="py-3.5 px-4 text-slate-300 whitespace-nowrap">{ev.location}</td>
                  <td className="py-3.5 px-4 font-mono text-cyan-400">
                    {ev.tracking_id ? `#${ev.tracking_id}` : '-'}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span className={`px-2.5 py-1 rounded-md border text-[10px] font-bold ${getSeverityBadge(ev.severity)}`}>
                      {ev.severity}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-300 max-w-md truncate">{ev.description}</td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span className={`px-2.5 py-1 rounded-md border text-[10px] font-bold ${getStatusBadge(ev.status)}`}>
                      {ev.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    {ev.status === 'NEW' && (
                      <button
                        onClick={() => onStatusChange(ev.id, 'ACKNOWLEDGED')}
                        className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 font-semibold text-[11px] transition-colors inline-flex items-center gap-1 mr-1"
                      >
                        <Check className="w-3 h-3" /> Ack
                      </button>
                    )}
                    {ev.status !== 'RESOLVED' && (
                      <button
                        onClick={() => onStatusChange(ev.id, 'RESOLVED')}
                        className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 font-semibold text-[11px] transition-colors inline-flex items-center gap-1"
                      >
                        <CheckCheck className="w-3 h-3" /> Resolve
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
