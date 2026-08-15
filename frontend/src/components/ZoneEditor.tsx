import React, { useState } from 'react';
import { Shield, Plus, Trash2, Save } from 'lucide-react';
import { RestrictedZone } from '../types';

interface ZoneEditorProps {
  zones: RestrictedZone[];
  onCreateZone: (data: Partial<RestrictedZone>) => void;
  onDeleteZone: (id: number) => void;
}

export const ZoneEditor: React.FC<ZoneEditorProps> = ({ zones, onCreateZone, onDeleteZone }) => {
  const [zoneName, setZoneName] = useState('');
  const [coordsInput, setCoordsInput] = useState('[[800,150],[1150,150],[1150,450],[800,450]]');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!zoneName) return;
    onCreateZone({
      camera_id: 1,
      name: zoneName,
      coordinates: coordsInput,
      enabled: true
    });
    setZoneName('');
  };

  return (
    <div className="glass-panel rounded-2xl border border-slate-800 p-6 shadow-xl">
      <div className="flex items-center gap-3 mb-4">
        <Shield className="w-5 h-5 text-rose-400" />
        <h3 className="text-base font-bold text-slate-100">Configured Polygon Restricted Zones</h3>
      </div>

      {/* List Existing Zones */}
      <div className="space-y-3 mb-6">
        {zones.map((z) => (
          <div
            key={z.id}
            className="flex items-center justify-between p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs"
          >
            <div>
              <div className="font-semibold text-slate-200">{z.name}</div>
              <div className="font-mono text-[10px] text-slate-400 mt-0.5">Polygon Points: {z.coordinates}</div>
            </div>
            <button
              onClick={() => onDeleteZone(z.id)}
              className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800"
              title="Delete Zone"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      {/* Add Zone Form */}
      <form onSubmit={handleSubmit} className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/80 space-y-3">
        <h4 className="text-xs font-semibold text-cyan-400">Add New Restricted Region</h4>
        <div>
          <label className="block text-[11px] text-slate-400 mb-1">Zone Name</label>
          <input
            type="text"
            placeholder="e.g. Server Room / Lab Block"
            value={zoneName}
            onChange={(e) => setZoneName(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
            required
          />
        </div>
        <div>
          <label className="block text-[11px] text-slate-400 mb-1">Polygon Coordinates JSON</label>
          <input
            type="text"
            value={coordsInput}
            onChange={(e) => setCoordsInput(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 font-mono focus:outline-none focus:border-cyan-500"
            required
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-2 transition-colors"
        >
          <Plus className="w-4 h-4" /> Save Zone Region
        </button>
      </form>
    </div>
  );
};
