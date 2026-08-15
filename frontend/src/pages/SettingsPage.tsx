import React, { useState } from 'react';
import { SystemSetting, RestrictedZone } from '../types';
import { ZoneEditor } from '../components/ZoneEditor';
import { Settings, Sliders, Save, ShieldAlert } from 'lucide-react';

interface SettingsPageProps {
  settings: SystemSetting | null;
  restrictedZones: RestrictedZone[];
  onUpdateSettings: (data: Partial<SystemSetting>) => void;
  onCreateZone: (data: Partial<RestrictedZone>) => void;
  onDeleteZone: (id: number) => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  settings,
  restrictedZones,
  onUpdateSettings,
  onCreateZone,
  onDeleteZone
}) => {
  const [crowdThreshold, setCrowdThreshold] = useState<number>(settings?.crowd_threshold ?? 5);
  const [entryCoords, setEntryCoords] = useState<string>(settings?.entry_line_coords ?? '[[100,400],[600,400]]');
  const [saved, setSaved] = useState(false);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings({
      crowd_threshold: crowdThreshold,
      entry_line_coords: entryCoords
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-extrabold text-slate-100 tracking-tight flex items-center gap-2">
          <Settings className="w-6 h-6 text-cyan-400" />
          System Threshold & ROI Configuration
        </h2>
        <p className="text-xs text-slate-400">Configure spatial regions, crowd limits, and AI alert parameters</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Threshold Form */}
        <div className="glass-panel rounded-2xl border border-slate-800 p-6 shadow-xl space-y-5">
          <div className="flex items-center gap-3">
            <Sliders className="w-5 h-5 text-cyan-400" />
            <h3 className="text-base font-bold text-slate-100">Global Overcrowding Alert Parameters</h3>
          </div>

          {saved && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
              Settings updated successfully! AI engine reloaded parameters.
            </div>
          )}

          <form onSubmit={handleSaveSettings} className="space-y-5">
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold text-slate-300">Maximum Crowd Threshold Limit</label>
                <span className="text-xs font-mono font-bold text-cyan-400">{crowdThreshold} Persons</span>
              </div>
              <input
                type="range"
                min="1"
                max="30"
                value={crowdThreshold}
                onChange={(e) => setCrowdThreshold(Number(e.target.value))}
                className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                Generates a MEDIUM severity alert if simultaneous person count exceeds this threshold.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Entry/Exit Line Coordinates JSON</label>
              <input
                type="text"
                value={entryCoords}
                onChange={(e) => setEntryCoords(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 font-mono focus:outline-none focus:border-cyan-500"
                required
              />
              <p className="text-[11px] text-slate-400 mt-1">Format: [[X1, Y1], [X2, Y2]] line segment endpoints.</p>
            </div>

            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-2 transition-colors shadow-lg shadow-cyan-500/20"
            >
              <Save className="w-4 h-4" /> Save Threshold Settings
            </button>
          </form>
        </div>

        {/* Restricted Zone Polygon Manager */}
        <ZoneEditor
          zones={restrictedZones}
          onCreateZone={onCreateZone}
          onDeleteZone={onDeleteZone}
        />
      </div>
    </div>
  );
};
