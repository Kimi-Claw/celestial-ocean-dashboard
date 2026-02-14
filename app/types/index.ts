export interface OceanCurrent {
  id: string;
  name: string;
  direction: number; // degrees (0-360)
  speed: number; // knots
  depth: number; // meters
  temperature: number; // celsius
  timeIndex: number; // 0-23 (hour of day)
  coordinates: {
    start: { x: number; y: number };
    end: { x: number; y: number };
    controlPoints: { x: number; y: number }[];
  };
}

export interface Particle {
  id: string;
  currentId: string;
  progress: number; // 0-1 along the curve
  size: number;
  opacity: number;
  speed: number;
  color: string;
}

export interface TimeRange {
  start: number; // 0-23
  end: number; // 0-23
}

export interface Star {
  x: number;
  y: number;
  size: number;
  opacity: number;
  twinkleSpeed: number;
}

export interface Nebula {
  x: number;
  y: number;
  radius: number;
  color: string;
  opacity: number;
}
