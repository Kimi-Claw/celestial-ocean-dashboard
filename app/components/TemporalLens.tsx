'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
import { TimeRange } from '../types';
import gsap from 'gsap';

interface TemporalLensProps {
  timeRange: TimeRange;
  onTimeRangeChange: (range: TimeRange) => void;
}

const TemporalLens: React.FC<TemporalLensProps> = ({ timeRange, onTimeRangeChange }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState<'start' | 'end' | 'both' | null>(null);
  const [dragStart, setDragStart] = useState({ x: 0, range: { start: 0, end: 0 } });

  const hours = Array.from({ length: 24 }, (_, i) => i);

  const getHourFromPosition = useCallback((clientX: number) => {
    if (!containerRef.current) return 0;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percentage = Math.max(0, Math.min(1, x / rect.width));
    return Math.round(percentage * 23);
  }, []);

  const handleMouseDown = useCallback(
    (e: React.MouseEvent, handle: 'start' | 'end' | 'both') => {
      e.preventDefault();
      setIsDragging(handle);
      setDragStart({
        x: e.clientX,
        range: { ...timeRange },
      });
    },
    [timeRange]
  );

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isDragging || !containerRef.current) return;

      const hour = getHourFromPosition(e.clientX);

      if (isDragging === 'start') {
        onTimeRangeChange({
          start: Math.min(hour, timeRange.end),
          end: timeRange.end,
        });
      } else if (isDragging === 'end') {
        onTimeRangeChange({
          start: timeRange.start,
          end: Math.max(hour, timeRange.start),
        });
      } else if (isDragging === 'both') {
        const deltaX = e.clientX - dragStart.x;
        const rect = containerRef.current.getBoundingClientRect();
        const deltaHours = Math.round((deltaX / rect.width) * 23);

        let newStart = dragStart.range.start + deltaHours;
        let newEnd = dragStart.range.end + deltaHours;

        if (newStart < 0) {
          newEnd -= newStart;
          newStart = 0;
        }
        if (newEnd > 23) {
          newStart -= newEnd - 23;
          newEnd = 23;
        }

        onTimeRangeChange({ start: newStart, end: newEnd });
      }
    },
    [isDragging, timeRange, dragStart, getHourFromPosition, onTimeRangeChange]
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(null);
  }, []);

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, handleMouseMove, handleMouseUp]);

  // Animate lens on mount
  useEffect(() => {
    if (containerRef.current) {
      gsap.fromTo(
        containerRef.current,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out', delay: 0.5 }
      );
    }
  }, []);

  const startPercent = (timeRange.start / 23) * 100;
  const endPercent = (timeRange.end / 23) * 100;

  const formatHour = (hour: number) => {
    return `${hour.toString().padStart(2, '0')}:00`;
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-24 bg-slate-900/50 rounded-xl backdrop-blur-md border border-slate-700/50 p-4"
      role="region"
      aria-label="Temporal lens - drag to adjust time range"
    >
      <div className="text-xs text-slate-400 mb-2 flex justify-between">
        <span>Temporal Lens</span>
        <span className="text-cyan-400">
          {formatHour(timeRange.start)} - {formatHour(timeRange.end)}
        </span>
      </div>

      {/* Timeline track */}
      <div className="relative h-10 bg-slate-800/50 rounded-lg overflow-hidden">
        {/* Hour markers */}
        <div className="absolute inset-0 flex justify-between px-2 items-center">
          {hours.map((hour) => (
            <div
              key={hour}
              className="w-0.5 h-2 bg-slate-600/50 rounded-full"
              style={{ opacity: hour % 3 === 0 ? 1 : 0.3 }}
            />
          ))}
        </div>

        {/* Selected range */}
        <div
          className="absolute top-0 h-full bg-gradient-to-r from-cyan-500/30 via-cyan-400/20 to-cyan-500/30 border-x-2 border-cyan-400/60 cursor-grab active:cursor-grabbing"
          style={{
            left: `${startPercent}%`,
            width: `${endPercent - startPercent}%`,
          }}
          onMouseDown={(e) => handleMouseDown(e, 'both')}
          role="slider"
          aria-valuemin={0}
          aria-valuemax={23}
          aria-valuenow={timeRange.start}
          aria-valuetext={`From ${formatHour(timeRange.start)} to ${formatHour(timeRange.end)}`}
          aria-label="Drag to move time range"
        >
          {/* Glassmorphism overlay */}
          <div className="absolute inset-0 backdrop-blur-sm bg-white/5" />
        </div>

        {/* Start handle */}
        <button
          className="absolute top-1/2 -translate-y-1/2 w-4 h-8 bg-cyan-400 rounded-full shadow-lg shadow-cyan-400/50 cursor-ew-resize hover:scale-110 transition-transform z-10 focus:outline-none focus:ring-2 focus:ring-cyan-300"
          style={{ left: `calc(${startPercent}% - 8px)` }}
          onMouseDown={(e) => handleMouseDown(e, 'start')}
          aria-label="Adjust start time"
          aria-valuemin={0}
          aria-valuemax={timeRange.end}
          aria-valuenow={timeRange.start}
        />

        {/* End handle */}
        <button
          className="absolute top-1/2 -translate-y-1/2 w-4 h-8 bg-cyan-400 rounded-full shadow-lg shadow-cyan-400/50 cursor-ew-resize hover:scale-110 transition-transform z-10 focus:outline-none focus:ring-2 focus:ring-cyan-300"
          style={{ left: `calc(${endPercent}% - 8px)` }}
          onMouseDown={(e) => handleMouseDown(e, 'end')}
          aria-label="Adjust end time"
          aria-valuemin={timeRange.start}
          aria-valuemax={23}
          aria-valuenow={timeRange.end}
        />
      </div>

      {/* Time labels */}
      <div className="flex justify-between mt-1 text-[10px] text-slate-500">
        <span>00:00</span>
        <span>06:00</span>
        <span>12:00</span>
        <span>18:00</span>
        <span>23:00</span>
      </div>
    </div>
  );
};

export default TemporalLens;
