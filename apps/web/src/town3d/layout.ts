// Pure ground-plane logic for the 3D Capital Town. No runtime imports, so it can be unit tested directly.
// Coordinates are metres on the ground: x is east, y is north (Blender axes).
// In the GLB and in Three.js a ground point (x, y) is at (x, height, -y).

export type Vec = { x: number; y: number };

export type Collider =
  | { kind: 'circle'; name: string; x: number; y: number; r: number }
  | { kind: 'box'; name: string; x: number; y: number; hw: number; hd: number; angle: number };

export const HALF_WORLD = 26.6;
export const PLAYER_RADIUS = 0.35;
export const PLAYER_SPEED = 4.3; // same 4.3 tiles per second as the 2D prototype (205 px/s over 48 px tiles)
export const INTERACT_RANGE = 2.5;
export const SPAWN: Vec = { x: 0, y: -6 };

/** Turn that points a building front at the plaza. Matches the asset's build script. */
export function facingPlaza(x: number, y: number): number {
  return Math.atan2(-x, y);
}

/** Box given in a building's local frame, where the front faces -y. */
function building(name: string, x: number, y: number, minX: number, maxX: number, minY: number, maxY: number): Collider {
  const angle = facingPlaza(x, y);
  const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
  return {
    kind: 'box', name, angle,
    x: x + cx * Math.cos(angle) - cy * Math.sin(angle),
    y: y + cx * Math.sin(angle) + cy * Math.cos(angle),
    hw: (maxX - minX) / 2, hd: (maxY - minY) / 2,
  };
}

const house = (name: string, x: number, y: number) => building(name, x, y, -2.4, 2.4, -2.35, 2.1);

export const STATIC_COLLIDERS: readonly Collider[] = [
  { kind: 'circle', name: 'ATR_Magic_Fountain', x: 0, y: 0, r: 3.3 },
  { kind: 'circle', name: 'ATR_Teleport_Portal', x: 14, y: -11, r: 3.65 },
  building('ATR_Guild_Hall', -12, 13, -5.25, 5.25, -4.95, 3.25),
  building('ATR_Merchant_Shop', 2, 17, -3.3, 3.4, -3.0, 2.35),
  building('ATR_Blacksmith_Workshop', -17, -3, -3.55, 3.55, -2.55, 2.55),
  house('ATR_House_01', 14, 13),
  house('ATR_House_02', 19, 1),
  house('ATR_House_03', -19, 9),
  house('ATR_House_04', -12, -15),
  house('ATR_House_05', 2, -19),
];

/** Trees and lanterns are positioned by the GLB itself; this gives each one a collider. */
export function propCollider(name: string, x: number, y: number): Collider | null {
  if (/^ATR_Tree_\d+$/.test(name)) return { kind: 'circle', name, x, y, r: 0.4 };
  if (/^ATR_Lantern_\d+$/.test(name)) return { kind: 'circle', name, x, y, r: 0.25 };
  return null;
}

function pushOut(p: Vec, c: Collider, radius: number): Vec {
  if (c.kind === 'circle') {
    const dx = p.x - c.x, dy = p.y - c.y;
    const d = Math.hypot(dx, dy), min = c.r + radius;
    if (d >= min) return p;
    if (d === 0) return { x: c.x + min, y: c.y };
    return { x: c.x + (dx / d) * min, y: c.y + (dy / d) * min };
  }
  const cos = Math.cos(c.angle), sin = Math.sin(c.angle);
  const dx = p.x - c.x, dy = p.y - c.y;
  let lx = dx * cos + dy * sin, ly = -dx * sin + dy * cos;
  const nx = Math.max(-c.hw, Math.min(c.hw, lx)), ny = Math.max(-c.hd, Math.min(c.hd, ly));
  const d = Math.hypot(lx - nx, ly - ny);
  if (d >= radius) return p;
  if (d > 0) {
    lx = nx + ((lx - nx) / d) * radius;
    ly = ny + ((ly - ny) / d) * radius;
  } else if (c.hw - Math.abs(lx) < c.hd - Math.abs(ly)) {
    lx = (Math.sign(lx) || 1) * (c.hw + radius);
  } else {
    ly = (Math.sign(ly) || 1) * (c.hd + radius);
  }
  return { x: c.x + lx * cos - ly * sin, y: c.y + lx * sin + ly * cos };
}

export function isBlocked(p: Vec, colliders: readonly Collider[], radius = PLAYER_RADIUS): boolean {
  if (Math.abs(p.x) > HALF_WORLD - radius || Math.abs(p.y) > HALF_WORLD - radius) return true;
  return colliders.some((c) => {
    const q = pushOut(p, c, radius);
    return Math.hypot(q.x - p.x, q.y - p.y) > 1e-6;
  });
}

/** Move in small steps, sliding along anything solid. Never ends inside a collider. */
export function moveWithCollisions(from: Vec, delta: Vec, colliders: readonly Collider[], radius = PLAYER_RADIUS): Vec {
  const steps = Math.max(1, Math.ceil(Math.hypot(delta.x, delta.y) / 0.1));
  const limit = HALF_WORLD - radius;
  let p = from;
  for (let i = 0; i < steps; i++) {
    let next = { x: p.x + delta.x / steps, y: p.y + delta.y / steps };
    for (const c of colliders) next = pushOut(next, c, radius);
    next = { x: Math.max(-limit, Math.min(limit, next.x)), y: Math.max(-limit, Math.min(limit, next.y)) };
    // two colliders can push into each other; stay put rather than pass through
    if (isBlocked(next, colliders, radius - 0.01)) break;
    p = next;
  }
  return p;
}

/** Screen input (x right, y down) to ground movement for the camera looking north-west. */
export function screenToGround(input: Vec): Vec {
  return { x: (input.x + input.y) * Math.SQRT1_2, y: (input.x - input.y) * Math.SQRT1_2 };
}

export const NPC_SPOTS: Readonly<Record<string, Vec>> = {
  'Warden Lyra': { x: -5.6, y: 5.6 },
  'Master Rowan': { x: -7.6, y: -1.2 },
  'Mira the Merchant': { x: 1.8, y: -5.2 },
};

export function nearestInRange<T extends Vec>(p: Vec, items: readonly T[], range = INTERACT_RANGE): T | null {
  let best: T | null = null, bestDistance = range;
  for (const item of items) {
    const d = Math.hypot(item.x - p.x, item.y - p.y);
    if (d < bestDistance) { best = item; bestDistance = d; }
  }
  return best;
}
