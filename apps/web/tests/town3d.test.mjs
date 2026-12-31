import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const load = async (path) => {
  const source = readFileSync(new URL(path, import.meta.url), 'utf8');
  const out = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
  return import('data:text/javascript;base64,' + Buffer.from(out).toString('base64'));
};
const town = await load('../src/town3d/layout.ts');
const { npcs } = await load('../src/game/world.ts');

// Minimal GLB reader, enough for node translations and vertex positions.
const glb = readFileSync(new URL('../public/models/capital-town.glb', import.meta.url));
const jsonLength = glb.readUInt32LE(12);
const gltf = JSON.parse(glb.subarray(20, 20 + jsonLength).toString('utf8'));
const binStart = 20 + jsonLength + 8;
function vertices(node) {
  const [tx, ty, tz] = node.translation ?? [0, 0, 0];
  return gltf.meshes[node.mesh].primitives.flatMap((primitive) => {
    const accessor = gltf.accessors[primitive.attributes.POSITION];
    const view = gltf.bufferViews[accessor.bufferView];
    const start = binStart + (view.byteOffset ?? 0) + (accessor.byteOffset ?? 0);
    return Array.from({ length: accessor.count }, (_, i) => {
      const at = start + i * (view.byteStride ?? 12);
      return { x: glb.readFloatLE(at) + tx, height: glb.readFloatLE(at + 4) + ty, y: -(glb.readFloatLE(at + 8) + tz) };
    });
  });
}
const props = gltf.nodes
  .map((n) => town.propCollider(n.name, n.translation?.[0] ?? 0, -(n.translation?.[2] ?? 0)))
  .filter(Boolean);
const colliders = [...town.STATIC_COLLIDERS, ...props];

test('every tree and lantern in the GLB gets a collider', () => {
  const expected = gltf.nodes.filter((n) => /^ATR_(Tree|Lantern)_\d+$/.test(n.name)).length;
  assert.ok(expected > 40);
  assert.equal(props.length, expected);
});

test('building colliders cover the geometry a character could walk into', () => {
  for (const collider of town.STATIC_COLLIDERS) {
    const node = gltf.nodes.find((n) => n.name === collider.name);
    assert.ok(node, `${collider.name} is missing from the GLB`);
    const solid = vertices(node).filter((v) => v.height > 0.2 && v.height < 1.8);
    assert.ok(solid.length > 0);
    // isBlocked with a 5 cm radius is the tolerance
    const outside = solid.filter((v) => !town.isBlocked(v, [collider], 0.05));
    assert.equal(outside.length, 0, `${collider.name}: ${outside.length} vertices outside, e.g. ${JSON.stringify(outside[0])}`);
  }
});

test('NPC spots match the roster and can be reached on foot from spawn', () => {
  assert.deepEqual(Object.keys(town.NPC_SPOTS).sort(), npcs.map((n) => n.name).sort());
  assert.equal(town.isBlocked(town.SPAWN, colliders), false);
  const step = 0.5, seen = new Set(), queue = [town.SPAWN], reached = [];
  while (queue.length) {
    const p = queue.pop(), key = `${p.x},${p.y}`;
    if (seen.has(key) || town.isBlocked(p, colliders)) continue;
    seen.add(key);
    reached.push(p);
    for (const [dx, dy] of [[step, 0], [-step, 0], [0, step], [0, -step]]) queue.push({ x: p.x + dx, y: p.y + dy });
  }
  for (const spot of Object.values(town.NPC_SPOTS)) {
    assert.ok(town.nearestInRange(spot, reached, 1), `cannot walk to ${JSON.stringify(spot)}`);
  }
});

test('spawn is within talking range of Mira, as in the 2D prototype', () => {
  const items = Object.entries(town.NPC_SPOTS).map(([name, spot]) => ({ name, ...spot }));
  assert.equal(town.nearestInRange(town.SPAWN, items).name, 'Mira the Merchant');
  assert.equal(town.nearestInRange({ x: 20, y: -20 }, items), null);
});

test('walking into anything solid never ends inside it, even with large steps', () => {
  for (const collider of colliders) {
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const from = { x: collider.x + Math.cos(a) * 9, y: collider.y + Math.sin(a) * 9 };
      if (town.isBlocked(from, colliders)) continue;
      const end = town.moveWithCollisions(from, { x: collider.x - from.x, y: collider.y - from.y }, colliders);
      assert.equal(town.isBlocked(end, colliders, town.PLAYER_RADIUS - 0.011), false, `${collider.name} from angle ${i}`);
    }
  }
});

test('movement slides along walls and stays on the island', () => {
  const wall = [{ kind: 'box', name: 'wall', x: 0, y: 0, hw: 5, hd: 0.5, angle: 0 }];
  const end = town.moveWithCollisions({ x: 0, y: -2 }, { x: 2, y: 2 }, wall);
  assert.ok(end.x > 1.9 && end.y <= -0.5 - town.PLAYER_RADIUS + 1e-6);
  const edge = town.moveWithCollisions({ x: 25, y: 0 }, { x: 50, y: 0 }, []);
  assert.ok(edge.x <= town.HALF_WORLD - town.PLAYER_RADIUS);
});

test('screen input maps to the isometric camera without changing speed', () => {
  const up = town.screenToGround({ x: 0, y: -1 });
  const right = town.screenToGround({ x: 1, y: 0 });
  assert.ok(up.x < 0 && up.y > 0);
  assert.ok(right.x > 0 && right.y > 0);
  assert.ok(Math.abs(Math.hypot(up.x, up.y) - 1) < 1e-10);
  assert.ok(Math.abs(up.x * right.x + up.y * right.y) < 1e-10);
});
