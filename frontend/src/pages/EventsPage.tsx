import React from 'react';
import { EventItem } from '../types';
import { EventTable } from '../components/EventTable';
import { BellRing } from 'lucide-react';

interface EventsPageProps {
  events: EventItem[];
  onStatusChange: (id: number, status: 'ACKNOWLEDGED' | 'RESOLVED') => void;
}

export const EventsPage: React.FC<EventsPageProps> = ({ events, onStatusChange }) => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-extrabold text-slate-100 tracking-tight flex items-center gap-2">
          <BellRing className="w-6 h-6 text-cyan-400" />
          Security Event History Log
        </h2>
        <p className="text-xs text-slate-400">Searchable audit trail of spatial AI surveillance alerts & events</p>
      </div>

      <EventTable events={events} onStatusChange={onStatusChange} />
    </div>
  );
};
