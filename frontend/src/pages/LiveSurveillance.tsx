import React, { useState } from 'react';
import { Camera } from '../types';
import { LivePlayer } from '../components/LivePlayer';
import { Video, Shield, AlertTriangle, Eye, Layers } from 'lucide-react';

interface LiveSurveillanceProps {
  cameras: Camera[];
}

export const LiveSurveillance: React.FC<LiveSurveillanceProps> = ({ cameras }) => {
  const [selectedCameraId, setSelectedCameraId] = useState<number>(1);

  const selectedCamera = cameras.find((c) => c.id === selectedCameraId) || cameras[0] || {
    id: 1,
    name: 'Main Entrance & Hallway',
    location: 'Academic Block A',
    status: 'ONLINE'
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-100 tracking-tight flex items-center gap-2">
            <Video className="w-6 h-6 text-cyan-400" />
            Live Surveillance Workspace
          </h2>
          <p className="text-xs text-slate-400">High-Precision YOLOv8 Detection & Multi-Object Tracking Engine</p>
        </div>

        {/* Camera Feed Selector */}
        <div className="flex items-center gap-2">
          <label className="text-xs text-slate-400 font-medium">Select Feed:</label>
          <select
            value={selectedCameraId}
            onChange={(e) => setSelectedCameraId(Number(e.target.value))}
            className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
          >
            {cameras.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.location})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Main Live Stream Player (3 cols) */}
        <div className="lg:col-span-3">
          <LivePlayer
            cameraId={selectedCamera.id}
            cameraName={selectedCamera.name}
            location={selectedCamera.location}
          />
        </div>

        {/* AI Analytics & Telemetry Legend (1 col) */}
        <div className="space-y-4">
          <div className="glass-panel rounded-2xl border border-slate-800 p-5 shadow-xl space-y-4">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <Layers className="w-4 h-4 text-cyan-400" />
              Active AI Overlay Legend
            </h3>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center gap-3">
                <div className="w-3 h-3 rounded bg-cyan-400 shadow-sm shadow-cyan-400"></div>
                <div>
                  <div className="font-semibold text-slate-200">Person Bounding Box</div>
                  <div className="text-[10px] text-slate-400">YOLOv8 Nano Class 0 Detection</div>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center gap-3">
                <div className="w-3 h-3 rounded bg-emerald-400 shadow-sm shadow-emerald-400"></div>
                <div>
                  <div className="font-semibold text-slate-200">Virtual Counting Line</div>
                  <div className="text-[10px] text-slate-400">Bi-Directional Entry/Exit Cross Product</div>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center gap-3">
                <div className="w-3 h-3 rounded bg-rose-500 shadow-sm shadow-rose-500"></div>
                <div>
                  <div className="font-semibold text-slate-200">Polygon Restricted Zone</div>
                  <div className="text-[10px] text-slate-400">Lab & Server Room Boundary</div>
                </div>
              </div>
            </div>
          </div>

          <div className="glass-panel rounded-2xl border border-slate-800 p-5 shadow-xl">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Detection Controls</h4>
            <p className="text-[11px] text-slate-400">
              Bounding boxes and track centroid trajectories update in real-time at 30 FPS.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
