import React, { useState } from 'react';
import { Camera as CameraType } from '../types';
import { Camera, Plus, Video, Activity, CheckCircle, XCircle } from 'lucide-react';

interface CamerasPageProps {
  cameras: CameraType[];
  onCreateCamera: (data: Partial<CameraType>) => void;
}

export const CamerasPage: React.FC<CamerasPageProps> = ({ cameras, onCreateCamera }) => {
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [source, setSource] = useState('./sample_videos/campus_entrance.mp4');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !location) return;

    onCreateCamera({
      name,
      location,
      source,
      status: 'ONLINE'
    });

    setName('');
    setLocation('');
    setShowModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-100 tracking-tight flex items-center gap-2">
            <Camera className="w-6 h-6 text-cyan-400" />
            Camera & Video Feed Management
          </h2>
          <p className="text-xs text-slate-400">Configure CCTV camera inputs, webcam sources, or RTSP streams</p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-2 transition-colors shadow-lg shadow-cyan-500/20"
        >
          <Plus className="w-4 h-4" /> Add Surveillance Camera
        </button>
      </div>

      {/* Camera Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {cameras.map((cam) => (
          <div key={cam.id} className="glass-panel rounded-2xl border border-slate-800 p-5 shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-cyan-400">
                  <Video className="w-5 h-5" />
                </div>
                <span className={`px-2.5 py-1 rounded-md border text-[10px] font-bold ${cam.status === 'ONLINE' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' : 'bg-slate-800 text-slate-400 border-slate-700'}`}>
                  {cam.status}
                </span>
              </div>
              <h3 className="text-base font-bold text-slate-100">{cam.name}</h3>
              <p className="text-xs text-slate-400 mt-0.5">{cam.location}</p>
              <div className="mt-3 p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 font-mono text-[11px] text-cyan-400 truncate">
                Source: {cam.source}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
              <span>CAM-{String(cam.id).padStart(2, '0')}</span>
              <span className="font-mono text-[10px]">Updated: Today</span>
            </div>
          </div>
        ))}
      </div>

      {/* Add Camera Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="glass-panel w-full max-w-md p-6 rounded-2xl border border-slate-800 shadow-2xl">
            <h3 className="text-base font-bold text-slate-100 mb-4">Register New Surveillance Camera</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs text-slate-300 mb-1">Camera Name</label>
                <input
                  type="text"
                  placeholder="e.g. Science Block Corridor"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1">Campus Location</label>
                <input
                  type="text"
                  placeholder="e.g. Block B - Floor 2"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1">Video Stream Source</label>
                <input
                  type="text"
                  placeholder="0 (Webcam) or MP4 path or RTSP URL"
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 font-mono focus:outline-none focus:border-cyan-500"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl text-slate-400 hover:text-slate-200 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs"
                >
                  Register Camera
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
