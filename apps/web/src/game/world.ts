export const TILE = 48;
export const COLS = 42;
export const ROWS = 30;
export const WORLD_W = COLS * TILE;
export const WORLD_H = ROWS * TILE;
export type Rect = { x: number; y: number; w: number; h: number };
export type Point = { x: number; y: number };
export const plaza = { x: 16 * TILE, y: 10 * TILE, w: 10 * TILE, h: 10 * TILE };
export const buildings: Rect[] = [
  { x: 3 * TILE, y: 3 * TILE, w: 8 * TILE, h: 6 * TILE },
  { x: 30 * TILE, y: 3 * TILE, w: 8 * TILE, h: 6 * TILE },
  { x: 3 * TILE, y: 21 * TILE, w: 8 * TILE, h: 6 * TILE },
  { x: 30 * TILE, y: 21 * TILE, w: 8 * TILE, h: 6 * TILE }
];
export const npcs = [
  { name: 'Warden Lyra', x: 19 * TILE, y: 11 * TILE, color: 0xb68bfa, message: 'Welcome to Aetheria! Explore our capital. The meadow portal opens in a future chapter.' },
  { name: 'Master Rowan', x: 24 * TILE, y: 14 * TILE, color: 0xf6ba5d, message: 'Every hero starts with one step. Training and equipment arrive in Phase P2.' },
  { name: 'Mira the Merchant', x: 20 * TILE, y: 18 * TILE, color: 0x5cd7be, message: 'The market is being prepared. No purchases or premium currency are enabled.' }
] as const;
export function clamp(value: number, min: number, max: number): number { return Math.max(min, Math.min(max, value)); }
export function normalize(x: number, y: number): Point {
  const length = Math.hypot(x, y);
  return length > 1 ? { x: x / length, y: y / length } : { x, y };
}
export function direction8(x: number, y: number): number {
  if (x === 0 && y === 0) return 0;
  return (Math.round(Math.atan2(y, x) / (Math.PI / 4)) + 8) % 8;
}
export function overlaps(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
export function canOccupy(x: number, y: number, radius = 12): boolean {
  if (x < radius || y < radius || x > WORLD_W - radius || y > WORLD_H - radius) return false;
  const feet = { x: x - radius, y: y - radius, w: radius * 2, h: radius * 2 };
  return !buildings.some(b => overlaps(feet, b));
}
