import { ClockData } from "../types";

/**
 * Replaces the external AI service with a local trigonometric engine.
 * This ensures 100% reliability, 2 hands exactly, and works offline.
 */

export const generateAsciiClock = async (customTime?: string): Promise<ClockData> => {
  // Simulate a tiny calculation delay for UI effect (feels more "computery")
  await new Promise(resolve => setTimeout(resolve, 150));

  let hours: number;
  let minutes: number;

  if (customTime) {
    const parts = customTime.split(':');
    hours = parseInt(parts[0], 10);
    minutes = parseInt(parts[1], 10);
  } else {
    // Random time generator
    hours = Math.floor(Math.random() * 24);
    minutes = Math.floor(Math.random() * 60);
  }

  // Ensure valid numbers
  if (isNaN(hours)) hours = 12;
  if (isNaN(minutes)) minutes = 0;

  const timeStr = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  const art = renderAsciiClock(hours, minutes);

  return {
    art,
    time: timeStr,
    reason: "Procedurally generated via Trigonometry Engine"
  };
};

const renderAsciiClock = (hours: number, minutes: number): string => {
  const width = 50;
  const height = 24;
  const centerX = width / 2;
  const centerY = height / 2;
  
  // Aspect ratio correction: terminal characters are usually ~2x taller than wide.
  // To make a circle look round, we treat X coordinates as "squashed" by this factor in math,
  // or stretch the X radius.
  const aspect = 0.55; 
  
  const grid: string[][] = Array(height).fill(null).map(() => Array(width).fill(' '));

  const radiusY = 10;
  const radiusX = radiusY / aspect;

  // 1. Draw the Clock Face (Circle)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      // Normalize coordinates relative to center
      const dy = y - centerY;
      const dx = (x - centerX) * aspect; // Correct aspect for distance calc
      
      const dist = Math.sqrt(dx*dx + dy*dy);

      // Outer Rim
      if (Math.abs(dist - radiusY) < 0.6) {
        // Choose character based on position to make it look smoother
        const angle = Math.atan2(dy, dx);
        if (Math.abs(Math.cos(angle)) > 0.5) grid[y][x] = '|';
        else grid[y][x] = '-';
        
        // Corners
        if (Math.abs(Math.abs(dx) - Math.abs(dy)) < 1) grid[y][x] = '+';
      }

      // Decorative center dot
      if (dist < 0.5) grid[y][x] = '@';
    }
  }

  // 2. Draw Markers (12, 3, 6, 9)
  // We manually place them to ensure they are readable
  putString(grid, centerX - 1, centerY - radiusY + 2, "12");
  putString(grid, centerX - 0.5, centerY + radiusY - 2, "6");
  putString(grid, centerX + radiusX - 4, centerY, "3");
  putString(grid, centerX - radiusX + 2, centerY, "9");

  // 3. Draw Hands
  
  // Minute Hand Angle (0 is top)
  // In canvas math (0 is right), so we subtract PI/2
  const minuteAngle = (minutes / 60) * 2 * Math.PI - Math.PI / 2;
  
  // Hour Hand Angle
  const hourVal = (hours % 12) + (minutes / 60);
  const hourAngle = (hourVal / 12) * 2 * Math.PI - Math.PI / 2;

  // Draw Hour Hand (Shorter, Thicker marker)
  // Length is ~55% of radius
  drawRay(grid, centerX, centerY, hourAngle, radiusY * 0.55, aspect, 'o');

  // Draw Minute Hand (Longer, Thinner marker)
  // Length is ~85% of radius
  drawRay(grid, centerX, centerY, minuteAngle, radiusY * 0.85, aspect, '*');

  // Join array
  return grid.map(row => row.join('')).join('\n');
};

const putString = (grid: string[][], x: number, y: number, str: string) => {
  const startX = Math.floor(x);
  const startY = Math.floor(y);
  if (startY < 0 || startY >= grid.length) return;
  
  for (let i = 0; i < str.length; i++) {
    if (startX + i >= 0 && startX + i < grid[0].length) {
      grid[startY][startX + i] = str[i];
    }
  }
};

const drawRay = (
  grid: string[][], 
  cx: number, 
  cy: number, 
  angle: number, 
  length: number, 
  aspect: number,
  char: string
) => {
  // Ray casting / Line drawing
  // We step along the ray and mark grid cells
  const steps = length * 2; // Higher resolution steps
  
  for (let i = 1; i <= steps; i++) {
    const r = (i / steps) * length;
    
    // Convert polar to cartesian
    // Note: dx needs to be divided by aspect to stretch back to grid coordinates
    const dy = Math.sin(angle) * r;
    const dx = (Math.cos(angle) * r) / aspect;
    
    const px = Math.round(cx + dx);
    const py = Math.round(cy + dy);

    if (py >= 0 && py < grid.length && px >= 0 && px < grid[0].length) {
      // Don't overwrite the center dot or numbers too aggressively
      const existing = grid[py][px];
      if (existing === ' ' || existing === '.' || existing === '-' || existing === '|') {
        grid[py][px] = char;
      }
      // Tip of the hand arrow
      if (i === steps) {
         grid[py][px] = char === '*' ? 'M' : 'H'; // M for Minute, H for Hour tip
      }
    }
  }
};
