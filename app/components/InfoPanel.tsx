'use client';

import React, { useEffect, useRef } from 'react';
import { OceanCurrent } from '../types';
import gsap from 'gsap';

interface InfoPanelProps {
  current: OceanCurrent | null;
}

const InfoPanel: React.FC<InfoPanelProps> = ({ current }) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (panelRef.current && contentRef.current) {
      if (current) {
        gsap.to(panelRef.current, {
          opacity: 1,
          x: 0,
          duration: 0.3,
          ease: 'power2.out',
        });
        gsap.fromTo(
          contentRef.current.children,
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.3, stagger: 0.05, ease: 'power2.out' }
        );
      } else {
        gsap.to(panelRef.current, {
          opacity: 0,
          x: 20,
          duration: 0.2,
          ease: 'power2.in',
        });
      }
    }
  }, [current]);

  const formatTime = (hour: number) => {
    return `${hour.toString().padStart(2, '0')}:00`;
  };

  const getTemperatureColor = (temp: number) => {
    if (temp < 5) return 'text-blue-400';
    if (temp < 15) return 'text-cyan-400';
    if (temp < 25) return 'text-amber-400';
    return 'text-red-400';
  };

  const getSpeedColor = (speed: number) => {
    if (speed < 2) return 'text-blue-400';
    if (speed < 3.5) return 'text-cyan-400';
    if (speed < 5) return 'text-amber-400';
    return 'text-red-400';
  };

  return (
    <div
      ref={panelRef}
      className="absolute top-4 right-4 w-72 bg-slate-900/80 backdrop-blur-xl rounded-xl border border-slate-700/50 p-4 shadow-2xl opacity-0 translate-x-5 z-20"
      aria-live="polite"
      aria-atomic="true"
    >
      {current ? (
        <div ref={contentRef} className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-white">{current.name}</h3>
            <div
              className="w-3 h-3 rounded-full animate-pulse"
              style={{
                backgroundColor:
                  current.speed > 3 ? '#22d3ee' : '#60a5fa',
                boxShadow: `0 0 10px ${current.speed > 3 ? '#22d3ee' : '#60a5fa'}`,
              }}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-800/50 rounded-lg p-2">
              <div className="text-xs text-slate-400 uppercase tracking-wider">
                Speed
              </div>
              <div className={`text-xl font-bold ${getSpeedColor(current.speed)}`}>
                {current.speed.toFixed(1)}
                <span className="text-sm font-normal text-slate-500 ml-1">knots</span>
              </div>
            </div>

            <div className="bg-slate-800/50 rounded-lg p-2">
              <div className="text-xs text-slate-400 uppercase tracking-wider">
                Direction
              </div>
              <div className="text-xl font-bold text-slate-200">
                {current.direction.toFixed(0)}°
              </div>
            </div>

            <div className="bg-slate-800/50 rounded-lg p-2">
              <div className="text-xs text-slate-400 uppercase tracking-wider">
                Temperature
              </div>
              <div className={`text-xl font-bold ${getTemperatureColor(current.temperature)}`}>
                {current.temperature.toFixed(1)}
                <span className="text-sm font-normal text-slate-500 ml-1">°C</span>
              </div>
            </div>

            <div className="bg-slate-800/50 rounded-lg p-2">
              <div className="text-xs text-slate-400 uppercase tracking-wider">
                Depth
              </div>
              <div className="text-xl font-bold text-slate-200">
                {current.depth < 1000
                  ? current.depth.toFixed(0)
                  : (current.depth / 1000).toFixed(1) + 'k'}
                <span className="text-sm font-normal text-slate-500 ml-1">
                  {current.depth < 1000 ? 'm' : 'km'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-700/50">
            <span className="text-xs text-slate-400">Time Index</span>
            <span className="text-sm text-cyan-400 font-medium">
              {formatTime(current.timeIndex)}
            </span>
          </div>
        </div>
      ) : (
        <div className="text-slate-500 text-sm text-center py-4">
          Hover over a current to view details
        </div>
      )}
    </div>
  );
};

export default InfoPanel;
