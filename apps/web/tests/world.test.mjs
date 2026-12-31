import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
test('capital world module declares safe bounds and NPCs',()=>{
 const src=readFileSync(new URL('../src/game/world.ts',import.meta.url),'utf8');
 assert.match(src,/export const COLS = 42/);
 assert.match(src,/export function canOccupy/);
 assert.match(src,/Warden Lyra/);
 assert.match(src,/Master Rowan/);
 assert.match(src,/Mira the Merchant/);
});
test('P1 remains local-only, no economy endpoints',()=>{
 const src=readFileSync(new URL('../src/game/Game.ts',import.meta.url),'utf8');
 assert.doesNotMatch(src,/Colyseus|service_role|wallet|payment/);
});
