import { OceanCurrent, Star, Nebula } from '../types';

export const generateMockOceanCurrents = (): OceanCurrent[] => {
  const currents: OceanCurrent[] = [];
  const currentNames = [
    'Gulf Stream',
    'Kuroshio',
    'Agulhas',
    'Brazil',
    'East Australian',
    'North Atlantic Drift',
    'Antarctic Circumpolar',
    'California',
    'Canary',
    'Benguela',
  ];

  for (let hour = 0; hour < 24; hour++) {
    currentNames.forEach((name, index) => {
      const baseAngle = (index * 36) + (hour * 2); // Spread currents around circle
      const radius = 150 + Math.random() * 200;
      const centerX = 400;
      const centerY = 400;

      // Create curved paths using Bezier control points
      const startX = centerX + Math.cos((baseAngle * Math.PI) / 180) * 80;
      const startY = centerY + Math.sin((baseAngle * Math.PI) / 180) * 80;
      const endX = centerX + Math.cos((baseAngle * Math.PI) / 180) * radius;
      const endY = centerY + Math.sin((baseAngle * Math.PI) / 180) * radius;

      // Add some curve variation
      const cp1X = centerX + Math.cos(((baseAngle + 20) * Math.PI) / 180) * (radius * 0.5);
      const cp1Y = centerY + Math.sin(((baseAngle + 20) * Math.PI) / 180) * (radius * 0.5);
      const cp2X = centerX + Math.cos(((baseAngle - 10) * Math.PI) / 180) * (radius * 0.8);
      const cp2Y = centerY + Math.sin(((baseAngle - 10) * Math.PI) / 180) * (radius * 0.8);

      currents.push({
        id: `${name.toLowerCase().replace(/\s+/g, '-')}-${hour}`,
        name,
        direction: baseAngle,
        speed: 1 + Math.random() * 4 + Math.sin(hour / 24 * Math.PI * 2) * 1.5,
        depth: 50 + Math.random() * 4000,
        temperature: 2 + Math.random() * 28,
        timeIndex: hour,
        coordinates: {
          start: { x: startX, y: startY },
          end: { x: endX, y: endY },
          controlPoints: [
            { x: cp1X, y: cp1Y },
            { x: cp2X, y: cp2Y },
          ],
        },
      });
    });
  }

  return currents;
};

export const generateStars = (count: number = 150): Star[] => {
  return Array.from({ length: count }, () => ({
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 2 + 0.5,
    opacity: Math.random() * 0.8 + 0.2,
    twinkleSpeed: Math.random() * 0.02 + 0.005,
  }));
};

export const generateNebulae = (): Nebula[] => {
  return [
    { x: 20, y: 30, radius: 40, color: '147, 51, 234', opacity: 0.15 }, // Purple
    { x: 80, y: 70, radius: 50, color: '59, 130, 246', opacity: 0.12 }, // Blue
    { x: 70, y: 20, radius: 35, color: '236, 72, 153', opacity: 0.1 }, // Pink
    { x: 30, y: 80, radius: 45, color: '6, 182, 212', opacity: 0.13 }, // Cyan
  ];
};

export const getCurrentsForTimeRange = (
  currents: OceanCurrent[],
  startHour: number,
  endHour: number
): OceanCurrent[] => {
  if (startHour <= endHour) {
    return currents.filter((c) => c.timeIndex >= startHour && c.timeIndex <= endHour);
  }
  // Handle wrap-around (e.g., 22:00 to 02:00)
  return currents.filter(
    (c) => c.timeIndex >= startHour || c.timeIndex <= endHour
  );
};
