import React, { useState } from 'react';
import { Play, Pause, RefreshCw, Maximize2, Camera, ShieldCheck } from 'lucide-react';

interface LivePlayerProps {
  cameraId?: number;
  cameraName?: string;
  location?: string;
}

export const LivePlayer: React.FC<LivePlayerProps> = ({
  cameraId = 1,
  cameraName = 'Main Entrance Hall',
  location = 'Academic Block A'
}) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [key, setKey] = useState(0);

  const streamUrl = `/api/cameras/${cameraId}/feed?t=${key}`;

  const handleRefresh = () => {
    setKey((prev) => prev + 1);
  };

  const handleTogglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  return (
    <div className="rounded-2xl glass-panel border border-slate-800 overflow-hidden shadow-2xl flex flex-col">
      {/* Stream Top HUD Bar */}
      <div className="bg-slate-900/90 border-b border-slate-800 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500"></span>
          </span>
          <div>
            <h4 className="text-sm font-bold text-slate-100 uppercase tracking-wide">{cameraName}</h4>
            <p className="text-[11px] text-slate-400">{location} • CAM-{String(cameraId).padStart(2, '0')}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-md bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-mono">
            YOLOv8 DETECTOR ACTIVE
          </span>
          <button
            onClick={handleRefresh}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-cyan-400 transition-colors"
            title="Refresh Stream"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Video Viewport Container */}
      <div className="relative aspect-video bg-black flex items-center justify-center overflow-hidden group">
        {isPlaying ? (
          <img
            src={streamUrl}
            alt="Live AI Surveillance Feed"
            className="w-full h-full object-contain"
            onError={(e) => {
              // Fallback placeholder if stream fails loading
              (e.target as HTMLElement).style.display = 'none';
            }}
          />
        ) : (
          <div className="text-center p-8">
            <Pause className="w-12 h-12 text-slate-600 mx-auto mb-2" />
            <p className="text-slate-400 text-sm">Stream Paused</p>
          </div>
        )}

        {/* Hover Controls Overlay */}
        <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/80 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={handleTogglePlay}
              className="p-2 rounded-lg bg-slate-800/80 text-slate-200 hover:text-cyan-400"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
            <span className="text-xs text-slate-300 font-mono">MJPEG / HTTP Stream</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] text-emerald-400 font-mono bg-emerald-950/60 px-2 py-1 rounded border border-emerald-500/30">
              30 FPS • 1080P
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
