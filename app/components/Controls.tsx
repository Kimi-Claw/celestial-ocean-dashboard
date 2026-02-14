'use client';

import React from 'react';
import gsap from 'gsap';

interface ControlsProps {
  isPlaying: boolean;
  speed: number;
  onPlayPause: () => void;
  onSpeedChange: (speed: number) => void;
}

const Controls: React.FC<ControlsProps> = ({
  isPlaying,
  speed,
  onPlayPause,
  onSpeedChange,
}) => {
  const buttonRef = React.useRef<HTMLButtonElement>(null);

  const handlePlayPause = () => {
    if (buttonRef.current) {
      gsap.to(buttonRef.current, {
        scale: 0.9,
        duration: 0.1,
        yoyo: true,
        repeat: 1,
        ease: 'power2.inOut',
      });
    }
    onPlayPause();
  };

  const speedOptions = [
    { value: 0.5, label: '0.5x' },
    { value: 1, label: '1x' },
    { value: 2, label: '2x' },
    { value: 4, label: '4x' },
  ];

  return (
    <div
      className="flex items-center gap-4 p-4 bg-slate-900/50 rounded-xl backdrop-blur-md border border-slate-700/50"
      role="region"
      aria-label="Animation controls"
    >
      {/* Play/Pause Button */}
      <button
        ref={buttonRef}
        onClick={handlePlayPause}
        className="flex items-center justify-center w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-full shadow-lg shadow-cyan-500/30 hover:shadow-cyan-500/50 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:ring-offset-2 focus:ring-offset-slate-900"
        aria-label={isPlaying ? 'Pause animation' : 'Play animation'}
      >
        {isPlaying ? (
          <svg
            className="w-5 h-5 text-white"
            fill="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <rect x="6" y="4" width="4" height="16" rx="1" />
            <rect x="14" y="4" width="4" height="16" rx="1" />
          </svg>
        ) : (
          <svg
            className="w-5 h-5 text-white ml-0.5"
            fill="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path d="M8 5v14l11-7z" />
          </svg>
        )}
      </button>

      {/* Speed Control */}
      <div className="flex flex-col gap-1">
        <label className="text-xs text-slate-400 uppercase tracking-wider">
          Speed
        </label>
        <div className="flex gap-1" role="radiogroup" aria-label="Animation speed">
          {speedOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => onSpeedChange(option.value)}
              className={`px-3 py-1 text-xs rounded-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-cyan-400 ${
                speed === option.value
                  ? 'bg-cyan-500/30 text-cyan-300 border border-cyan-500/50'
                  : 'bg-slate-800/50 text-slate-400 border border-slate-700/50 hover:bg-slate-700/50'
              }`}
              role="radio"
              aria-checked={speed === option.value}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Keyboard shortcuts hint */}
      <div className="hidden sm:flex items-center gap-2 ml-auto text-xs text-slate-500">
        <kbd className="px-2 py-1 bg-slate-800 rounded border border-slate-700">Space</kbd>
        <span>Play/Pause</span>
      </div>
    </div>
  );
};

export default Controls;
