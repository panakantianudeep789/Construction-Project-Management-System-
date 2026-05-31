import React, { useState } from 'react';
import { Site } from '../types';
import { MapPin, Radio } from 'lucide-react';

interface BlueprintMapProps {
  sites: Site[];
  onSiteClick?: (site: Site) => void;
}

export const BlueprintMap: React.FC<BlueprintMapProps> = ({ sites, onSiteClick }) => {
  const [selectedSiteId, setSelectedSiteId] = useState<number | null>(null);

  // Parse GPS location coordinates or fallback to pseudo grid positions
  const getGridCoords = (gpsLocation: string, idx: number) => {
    try {
      const parts = gpsLocation.split(',');
      const lat = parseFloat(parts[0]);
      const lng = parseFloat(parts[1]);
      
      // Map latitude and longitude to percentage-based coordinates within our blueprint canvas
      // NY center reference: lat 40.7, lng -74.0
      const x = Math.min(85, Math.max(15, Math.abs((lng + 74.05) * 600) % 90));
      const y = Math.min(85, Math.max(15, Math.abs((lat - 40.68) * 800) % 90));
      return { x: `${x}%`, y: `${y}%` };
    } catch (e) {
      // fallback
      const fallbacks = [
        { x: '25%', y: '35%' },
        { x: '70%', y: '30%' },
        { x: '45%', y: '65%' },
        { x: '80%', y: '75%' },
      ];
      return fallbacks[idx % fallbacks.length];
    }
  };

  return (
    <div className="relative w-full h-[480px] bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden shadow-inner select-none blueprint-grid">
      {/* HUD Scanner Header */}
      <div className="absolute top-4 left-4 z-10 flex items-center space-x-2.5 px-3.5 py-1.5 bg-slate-900/90 border border-slate-700/80 rounded-xl text-slate-350 backdrop-blur-sm">
        <Radio className="w-4 h-4 text-brand-500 animate-pulse" />
        <span className="text-[10px] font-bold tracking-widest uppercase text-brand-400">
          SYSTEM ACTIVE // bluePrint COORDINATES LOG
        </span>
      </div>

      {/* Vector blueprints outlines (Simulating machinery & foundations) */}
      <svg className="absolute inset-0 w-full h-full text-slate-800/20" xmlns="http://www.w3.org/2000/svg">
        {/* Base compass grid rings */}
        <circle cx="50%" cy="50%" r="20%" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" fill="none" />
        <circle cx="50%" cy="50%" r="40%" stroke="currentColor" strokeWidth="1" strokeDasharray="5 5" fill="none" />
        
        {/* Staging & Crane sweeps */}
        <path d="M 50, 0 L 50, 480 M 0, 240 L 800, 240" stroke="currentColor" strokeWidth="0.5" strokeDasharray="2 2" />
        <rect x="15%" y="20%" width="30%" height="25%" rx="6" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4" fill="none" />
        <circle cx="30%" cy="32.5%" r="5%" stroke="rgba(249,115,22,0.15)" strokeWidth="1" fill="none" className="animate-spin-slow origin-center" />
        
        <rect x="55%" y="45%" width="25%" height="30%" rx="6" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4" fill="none" />
        
        {/* Hazard Safety Border line */}
        <line x1="5%" y1="90%" x2="95%" y2="90%" stroke="rgba(239,68,68,0.2)" strokeWidth="2" strokeDasharray="8 4" />
      </svg>

      {/* Live Site coordinates pinouts */}
      {sites.map((site, index) => {
        const coords = getGridCoords(site.gpsLocation, index);
        const isSelected = selectedSiteId === site.id;

        return (
          <div
            key={site.id}
            className="absolute transition-all duration-300 transform -translate-x-1/2 -translate-y-1/2"
            style={{ left: coords.x, top: coords.y }}
          >
            {/* Pulsing signal ring */}
            <span className={`absolute -inset-4 rounded-full animate-ping duration-1000 ${
              site.status === 'Active' 
                ? 'bg-brand-500/10' 
                : site.status === 'Maintenance' 
                  ? 'bg-amber-500/10' 
                  : 'bg-red-500/10'
            }`} />

            {/* Clickable node indicator */}
            <button
              onClick={() => {
                setSelectedSiteId(site.id);
                if (onSiteClick) onSiteClick(site);
              }}
              className={`relative flex items-center justify-center w-8 h-8 rounded-full border-2 shadow-lg transition-all duration-300 hover:scale-125 focus:outline-none ${
                isSelected
                  ? 'bg-brand-500 border-white text-white scale-125 ring-4 ring-brand-500/30'
                  : site.status === 'Active'
                    ? 'bg-slate-900 border-brand-500 text-brand-400'
                    : site.status === 'Maintenance'
                      ? 'bg-slate-900 border-amber-500 text-amber-400'
                      : 'bg-slate-900 border-red-500 text-red-400'
              }`}
            >
              <MapPin className="w-4 h-4" />
            </button>

            {/* Simple tooltip panel */}
            <div className={`absolute top-9 left-1/2 transform -translate-x-1/2 z-20 pointer-events-none transition-all duration-200 ${
              isSelected ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 -translate-y-1'
            }`}>
              <div className="px-3 py-1.5 bg-slate-900 text-white rounded-xl border border-slate-700 shadow-xl whitespace-nowrap">
                <p className="text-[11px] font-bold tracking-tight">{site.name}</p>
                <div className="flex items-center space-x-1 mt-0.5">
                  <span className={`w-1.5 h-1.5 rounded-full ${
                    site.status === 'Active' 
                      ? 'bg-green-400' 
                      : site.status === 'Maintenance' 
                        ? 'bg-amber-400' 
                        : 'bg-red-400'
                  }`} />
                  <span className="text-[9px] font-semibold text-slate-400">{site.status}</span>
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* Blueprint Legend Map key */}
      <div className="absolute bottom-4 right-4 z-10 p-3 bg-slate-900/95 border border-slate-800 rounded-xl backdrop-blur-sm shadow-xl max-w-[200px]">
        <h5 className="text-[9px] font-bold tracking-wider text-slate-450 uppercase mb-2">
          Blueprint Legend
        </h5>
        <div className="space-y-1.5 text-[10px] font-medium text-slate-300">
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-brand-500 border border-white" />
            <span>Active Site Link</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-900 border border-amber-500" />
            <span>Maintenance Hold</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-900 border border-red-500" />
            <span>Suspended Zone</span>
          </div>
        </div>
      </div>
    </div>
  );
};
