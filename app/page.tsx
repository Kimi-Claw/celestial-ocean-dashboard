'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import RadialFlowCanvas from './components/RadialFlowCanvas';
import TemporalLens from './components/TemporalLens';
import Controls from './components/Controls';
import InfoPanel from './components/InfoPanel';
import { generateMockOceanCurrents, getCurrentsForTimeRange } from './data/oceanData';
import { OceanCurrent, TimeRange } from './types';

gsap.registerPlugin(useGSAP);

export default function Home() {
  const [allCurrents] = useState<OceanCurrent[]>(() => generateMockOceanCurrents());
  const [timeRange, setTimeRange] = useState<TimeRange>({ start: 0, end: 23 });
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [hoveredCurrent, setHoveredCurrent] = useState<OceanCurrent | null>(null);
  const [mounted, setMounted] = useState(false);

  const containerRef = React.useRef<HTMLDivElement>(null);
  const headerRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Initial animations
  useEffect(() => {
    if (mounted && headerRef.current) {
      const ctx = gsap.context(() => {
        gsap.fromTo(
          headerRef.current,
          { opacity: 0, y: -30 },
          { opacity: 1, y: 0, duration: 1, ease: 'power3.out' }
        );
      });
      return () => ctx.revert();
    }
  }, [mounted]);

  // Filter currents based on time range
  const visibleCurrents = useMemo(() => {
    return getCurrentsForTimeRange(allCurrents, timeRange.start, timeRange.end);
  }, [allCurrents, timeRange]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        setIsPlaying((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handlePlayPause = useCallback(() => {
    setIsPlaying((prev) => !prev);
  }, []);

  const handleSpeedChange = useCallback((newSpeed: number) => {
    setSpeed(newSpeed);
  }, []);

  const handleTimeRangeChange = useCallback((newRange: TimeRange) => {
    setTimeRange(newRange);
  }, []);

  const handleCurrentHover = useCallback((current: OceanCurrent | null) => {
    setHoveredCurrent(current);
  }, []);

  if (!mounted) {
    return null;
  }

  return (
    <main
      ref={containerRef}
      className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-indigo-950 text-white overflow-hidden"
      role="main"
      aria-label="Celestial Ocean Current Dashboard"
    >
      {/* Background stars effect */}
      <div className="fixed inset-0 pointer-events-none">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(circle at 50% 50%, transparent 0%, rgba(10, 10, 26, 0.8) 100%)`,
          }}
        />
      </div>

      <div className="relative z-10 container mx-auto px-4 py-6 min-h-screen flex flex-col">
        {/* Header */}
        <header ref={headerRef} className="mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                Celestial Ocean Currents
              </h1>
              <p className="text-slate-400 mt-1 text-sm">
                Real-time visualization of global ocean current patterns
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-500">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                <span>Live Data</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-purple-400" />
                <span>{visibleCurrents.length} Currents</span>
              </div>
            </div>
          </div>
        </header>

        {/* Main Visualization Area */}
        <div className="flex-1 flex flex-col lg:flex-row gap-6 min-h-0">
          {/* Canvas Container */}
          <div className="flex-1 relative flex items-center justify-center min-h-[400px] lg:min-h-0">
            <div className="relative w-full max-w-[800px] aspect-square">
              <RadialFlowCanvas
                currents={visibleCurrents}
                timeRange={timeRange}
                isPlaying={isPlaying}
                speed={speed}
                onCurrentHover={handleCurrentHover}
              />
              <InfoPanel current={hoveredCurrent} />
            </div>
          </div>

          {/* Sidebar Controls */}
          <div className="lg:w-80 flex flex-col gap-4">
            {/* Controls */}
            <Controls
              isPlaying={isPlaying}
              speed={speed}
              onPlayPause={handlePlayPause}
              onSpeedChange={handleSpeedChange}
            />

            {/* Temporal Lens */}
            <TemporalLens
              timeRange={timeRange}
              onTimeRangeChange={handleTimeRangeChange}
            />

            {/* Stats Panel */}
            <div className="bg-slate-900/50 rounded-xl backdrop-blur-md border border-slate-700/50 p-4">
              <h3 className="text-sm font-semibold text-slate-300 mb-3">
                Current Statistics
              </h3>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Active Currents</span>
                  <span className="text-cyan-400 font-medium">
                    {visibleCurrents.length}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Avg Speed</span>
                  <span className="text-cyan-400 font-medium">
                    {visibleCurrents.length > 0
                      ? (
                          visibleCurrents.reduce((a, b) => a + b.speed, 0) /
                          visibleCurrents.length
                        ).toFixed(1)
                      : 0}{' '}
                    knots
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Time Range</span>
                  <span className="text-cyan-400 font-medium">
                    {timeRange.start.toString().padStart(2, '0')}:00 -{' '}
                    {timeRange.end.toString().padStart(2, '0')}:00
                  </span>
                </div>
              </div>
            </div>

            {/* Legend */}
            <div className="bg-slate-900/50 rounded-xl backdrop-blur-md border border-slate-700/50 p-4">
              <h3 className="text-sm font-semibold text-slate-300 mb-3">Legend</h3>
              <div className="space-y-2 text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-gradient-to-r from-cyan-400 to-cyan-200" />
                  <span className="text-slate-400">Particle Flow</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-amber-400" />
                  <span className="text-slate-400">Central Core</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-cyan-400/30 border border-cyan-400/60" />
                  <span className="text-slate-400">Current Path</span>
                </div>
              </div>
            </div>

            {/* Instructions */}
            <div className="bg-slate-900/30 rounded-xl border border-slate-800/50 p-4 text-xs text-slate-500">
              <p className="mb-2">
                <strong className="text-slate-400">Interactions:</strong>
              </p>
              <ul className="space-y-1 list-disc list-inside">
                <li>Hover over currents for details</li>
                <li>Drag temporal lens to filter time</li>
                <li>Press Space to play/pause</li>
                <li>Adjust speed for faster/slower flow</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-6 pt-4 border-t border-slate-800/50 text-center text-xs text-slate-600">
          <p>
            Celestial Ocean Current Dashboard • Built with Next.js, React, TypeScript,
            Tailwind CSS & GSAP
          </p>
        </footer>
      </div>
    </main>
  );
}
