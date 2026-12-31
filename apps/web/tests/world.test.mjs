import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
const source = readFileSync(new URL('../src/game/world.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const world = await import('data:text/javascript;base64,' + Buffer.from(compiled).toString('base64'));
test('world size and NPC roster', () => {
 assert.equal(world.WORLD_W, 2016);
 assert.equal(world.WORLD_H, 1440);
 assert.deepEqual(world.npcs.map(n => n.name), ['Warden Lyra','Master Rowan','Mira the Merchant']);
});
test('movement diagonal normalization and analog magnitude', () => {
 const p=world.normalize(1,1);
 assert.ok(Math.abs(Math.hypot(p.x,p.y)-1)<1e-10);
 assert.deepEqual(world.normalize(.3,.4), {x:.3,y:.4});
 assert.deepEqual(world.normalize(0,0), {x:0,y:0});
});
test('8-direction facing is deterministic', () => {
 const seen=new Set();
 for (const [x,y] of [[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]]) seen.add(world.direction8(x,y));
 assert.equal(seen.size,8);
});
test('building collision and map boundaries', () => {
 assert.equal(world.canOccupy(-1,100),false);
 assert.equal(world.canOccupy(world.WORLD_W+1,100),false);
 assert.equal(world.canOccupy(100,-1),false);
 assert.equal(world.canOccupy(100,world.WORLD_H+1),false);
 for(const b of world.buildings) assert.equal(world.canOccupy(b.x+b.w/2,b.y+b.h/2),false);
 assert.equal(world.canOccupy(21*world.TILE,19*world.TILE),true);
});
test('rectangle intersection handles edge touching',()=>{
 assert.equal(world.overlaps({x:0,y:0,w:10,h:10},{x:10,y:0,w:10,h:10}),false);
 assert.equal(world.overlaps({x:0,y:0,w:10,h:10},{x:9,y:0,w:10,h:10}),true);
});
test('P1 is local-only and has no payment authority',()=>{
 const game=readFileSync(new URL('../src/game/Game.ts',import.meta.url),'utf8');
 assert.doesNotMatch(game,/Colyseus|service_role|wallet|payment/);
});
