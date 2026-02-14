'use client';

import React, { useRef, useEffect, useCallback, useState } from 'react';
import { OceanCurrent, Particle, Star, Nebula, TimeRange } from '../types';
import { useAnimationFrame } from '../hooks/useAnimation';
import gsap from 'gsap';

interface RadialFlowCanvasProps {
  currents: OceanCurrent[];
  timeRange: TimeRange;
  isPlaying: boolean;
  speed: number;
  onCurrentHover?: (current: OceanCurrent | null) => void;
}

const RadialFlowCanvas: React.FC<RadialFlowCanvasProps> = ({
  currents,
  timeRange,
  isPlaying,
  speed,
  onCurrentHover,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const starsRef = useRef<Star[]>([]);
  const nebulaeRef = useRef<Nebula[]>([]);
  const hoveredCurrentRef = useRef<string | null>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 800 });

  // Initialize stars and nebulae
  useEffect(() => {
    // Generate stars
    starsRef.current = Array.from({ length: 200 }, () => ({
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 2 + 0.5,
      opacity: Math.random() * 0.8 + 0.2,
      twinkleSpeed: Math.random() * 0.02 + 0.005,
    }));

    // Generate nebulae
    nebulaeRef.current = [
      { x: 15, y: 25, radius: 35, color: '147, 51, 234', opacity: 0.12 },
      { x: 75, y: 70, radius: 45, color: '59, 130, 246', opacity: 0.1 },
      { x: 65, y: 15, radius: 30, color: '236, 72, 153', opacity: 0.08 },
      { x: 25, y: 75, radius: 40, color: '6, 182, 212', opacity: 0.11 },
      { x: 85, y: 40, radius: 25, color: '139, 92, 246', opacity: 0.09 },
    ];
  }, []);

  // Initialize particles for currents
  useEffect(() => {
    const newParticles: Particle[] = [];
    const colors = ['#22d3ee', '#67e8f9', '#a5f3fc', '#c4b5fd', '#e0e7ff'];

    currents.forEach((current) => {
      const particleCount = Math.floor(current.speed * 3) + 2;
      for (let i = 0; i < particleCount; i++) {
        newParticles.push({
          id: `${current.id}-p${i}`,
          currentId: current.id,
          progress: Math.random(),
          size: Math.random() * 3 + 1,
          opacity: Math.random() * 0.6 + 0.4,
          speed: (current.speed / 10) * 0.002,
          color: colors[Math.floor(Math.random() * colors.length)],
        });
      }
    });

    particlesRef.current = newParticles;
  }, [currents]);

  // Handle resize
  useEffect(() => {
    const handleResize = () => {
      const container = canvasRef.current?.parentElement;
      if (container) {
        const size = Math.min(container.clientWidth, container.clientHeight, 800);
        setDimensions({ width: size, height: size });
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Bezier curve calculation
  const getBezierPoint = useCallback(
    (t: number, p0: { x: number; y: number }, p1: { x: number; y: number }, p2: { x: number; y: number }, p3: { x: number; y: number }) => {
      const oneMinusT = 1 - t;
      return {
        x:
          Math.pow(oneMinusT, 3) * p0.x +
          3 * Math.pow(oneMinusT, 2) * t * p1.x +
          3 * oneMinusT * Math.pow(t, 2) * p2.x +
          Math.pow(t, 3) * p3.x,
        y:
          Math.pow(oneMinusT, 3) * p0.y +
          3 * Math.pow(oneMinusT, 2) * t * p1.y +
          3 * oneMinusT * Math.pow(t, 2) * p2.y +
          Math.pow(t, 3) * p3.y,
      };
    },
    []
  );

  // Main render loop
  const render = useCallback(
    (deltaTime: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const { width, height } = dimensions;
      const centerX = width / 2;
      const centerY = height / 2;
      const scale = width / 800;

      // Clear canvas
      ctx.fillStyle = '#0a0a1a';
      ctx.fillRect(0, 0, width, height);

      // Draw nebulae
      nebulaeRef.current.forEach((nebula) => {
        const gradient = ctx.createRadialGradient(
          (nebula.x / 100) * width,
          (nebula.y / 100) * height,
          0,
          (nebula.x / 100) * width,
          (nebula.y / 100) * height,
          nebula.radius * scale
        );
        gradient.addColorStop(0, `rgba(${nebula.color}, ${nebula.opacity})`);
        gradient.addColorStop(0.5, `rgba(${nebula.color}, ${nebula.opacity * 0.5})`);
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);
      });

      // Draw stars with twinkling
      const time = Date.now() * 0.001;
      starsRef.current.forEach((star) => {
        const twinkle = Math.sin(time * star.twinkleSpeed * 100) * 0.3 + 0.7;
        ctx.beginPath();
        ctx.arc(
          (star.x / 100) * width,
          (star.y / 100) * height,
          star.size * scale,
          0,
          Math.PI * 2
        );
        ctx.fillStyle = `rgba(255, 255, 255, ${star.opacity * twinkle})`;
        ctx.fill();
      });

      // Draw central celestial body (planet/sun)
      const planetGradient = ctx.createRadialGradient(
        centerX,
        centerY,
        0,
        centerX,
        centerY,
        60 * scale
      );
      planetGradient.addColorStop(0, 'rgba(255, 200, 100, 0.9)');
      planetGradient.addColorStop(0.3, 'rgba(255, 150, 50, 0.7)');
      planetGradient.addColorStop(0.6, 'rgba(200, 100, 50, 0.4)');
      planetGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = planetGradient;
      ctx.fillRect(centerX - 80 * scale, centerY - 80 * scale, 160 * scale, 160 * scale);

      // Draw planet core
      ctx.beginPath();
      ctx.arc(centerX, centerY, 25 * scale, 0, Math.PI * 2);
      const coreGradient = ctx.createRadialGradient(
        centerX - 5 * scale,
        centerY - 5 * scale,
        0,
        centerX,
        centerY,
        25 * scale
      );
      coreGradient.addColorStop(0, '#fef3c7');
      coreGradient.addColorStop(0.5, '#fbbf24');
      coreGradient.addColorStop(1, '#d97706');
      ctx.fillStyle = coreGradient;
      ctx.fill();

      // Draw current paths and particles
      currents.forEach((current) => {
        const startX = centerX + (current.coordinates.start.x - 400) * scale;
        const startY = centerY + (current.coordinates.start.y - 400) * scale;
        const endX = centerX + (current.coordinates.end.x - 400) * scale;
        const endY = centerY + (current.coordinates.end.y - 400) * scale;
        const cp1X = centerX + (current.coordinates.controlPoints[0].x - 400) * scale;
        const cp1Y = centerY + (current.coordinates.controlPoints[0].y - 400) * scale;
        const cp2X = centerX + (current.coordinates.controlPoints[1].x - 400) * scale;
        const cp2Y = centerY + (current.coordinates.controlPoints[1].y - 400) * scale;

        // Draw curve path (subtle)
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.bezierCurveTo(cp1X, cp1Y, cp2X, cp2Y, endX, endY);
        const isHovered = hoveredCurrentRef.current === current.id;
        ctx.strokeStyle = isHovered
          ? 'rgba(34, 211, 238, 0.3)'
          : 'rgba(34, 211, 238, 0.08)';
        ctx.lineWidth = isHovered ? 2 : 1;
        ctx.stroke();

        // Draw particles for this current
        particlesRef.current
          .filter((p) => p.currentId === current.id)
          .forEach((particle) => {
            // Update particle position
            if (isPlaying) {
              particle.progress += particle.speed * speed * (deltaTime / 16);
              if (particle.progress >= 1) {
                particle.progress = 0;
              }
            }

            const pos = getBezierPoint(
              particle.progress,
              { x: startX, y: startY },
              { x: cp1X, y: cp1Y },
              { x: cp2X, y: cp2Y },
              { x: endX, y: endY }
            );

            // Draw particle with glow
            const glowSize = particle.size * scale * (isHovered ? 2 : 1.5);
            const gradient = ctx.createRadialGradient(
              pos.x,
              pos.y,
              0,
              pos.x,
              pos.y,
              glowSize
            );
            gradient.addColorStop(0, particle.color);
            gradient.addColorStop(0.4, particle.color + '80');
            gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

            ctx.beginPath();
            ctx.arc(pos.x, pos.y, glowSize, 0, Math.PI * 2);
            ctx.fillStyle = gradient;
            ctx.fill();

            // Draw particle core
            ctx.beginPath();
            ctx.arc(pos.x, pos.y, particle.size * scale * 0.5, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
            ctx.fill();
          });
      });
    },
    [currents, dimensions, isPlaying, speed, getBezierPoint]
  );

  useAnimationFrame(render, true);

  // Handle mouse interactions
  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas || !onCurrentHover) return;

      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const { width, height } = dimensions;
      const centerX = width / 2;
      const centerY = height / 2;
      const scale = width / 800;

      let found = false;
      for (const current of currents) {
        const startX = centerX + (current.coordinates.start.x - 400) * scale;
        const startY = centerY + (current.coordinates.start.y - 400) * scale;
        const endX = centerX + (current.coordinates.end.x - 400) * scale;
        const endY = centerY + (current.coordinates.end.y - 400) * scale;

        // Simple distance check to endpoints
        const distToStart = Math.hypot(x - startX, y - startY);
        const distToEnd = Math.hypot(x - endX, y - endY);

        if (distToStart < 30 || distToEnd < 30) {
          hoveredCurrentRef.current = current.id;
          onCurrentHover(current);
          found = true;
          break;
        }
      }

      if (!found) {
        hoveredCurrentRef.current = null;
        onCurrentHover(null);
      }
    },
    [currents, dimensions, onCurrentHover]
  );

  return (
    <canvas
      ref={canvasRef}
      width={dimensions.width}
      height={dimensions.height}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => {
        hoveredCurrentRef.current = null;
        onCurrentHover?.(null);
      }}
      className="cursor-crosshair"
      style={{ maxWidth: '100%', height: 'auto' }}
      aria-label="Ocean currents radial flow visualization"
      role="img"
    />
  );
};

export default RadialFlowCanvas;
