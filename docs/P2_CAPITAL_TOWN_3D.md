# P2 — 3D Capital Town preview

Open with `?town=3d` (add `&stats=1` for the on-screen counters). Without it the game is the Phaser P1 prototype, unchanged.

## Decision still open
`GAME_DESIGN.md` §11.2 says Blender can render props to 2D sprite sheets and "final gameplay remains fully 2D".
This preview renders the environment in real time with Three.js (characters stay 2D sprites), which differs from that.
It is therefore additive and opt-in. Making it the default needs an owner decision and a design update.

| Option | Cost | Note |
|---|---|---|
| A. Adopt real-time 2.5D (this preview) | Second renderer to maintain, or port combat and VFX to Three.js | Update GDD §11 |
| B. Keep Phaser; pre-render this town to 2D layers | Needs an export pipeline and depth sorting | Matches the current GDD |

### If A is approved: migration steps
1. Update GDD §11 and `ARCHITECTURE.md` ADR-002.
2. Move NPC and world data from pixel tiles to metres, shared by one source.
3. Add authored 8-direction character sprites (the current ones copy P1 placeholders).
4. Run physical-device QA, then switch the default. Keep Phaser behind `?town=2d` for one release.

## What is implemented
- `apps/web/src/town3d/`: GLB loading with progress and error states, ambient + hemisphere + directional light, one-off shadow map, true isometric orthographic camera that follows the player.
- Scale 1 unit = 1 m, no rotation or rescale needed. The GLB file is byte-identical to the Blender export.
- Movement with sliding collision. Building, fountain and portal colliders are in `layout.ts`; tree and lantern colliders come from GLB node positions.
- Same three NPCs and dialogue text as P1. P1 behaviour kept: talking is possible from spawn (Mira), movement stops during dialogue.
- WASD / arrows / E / Space, and the existing virtual joystick and TALK button.
- WebGL context loss shows a message and recovers when the browser restores the context.

## Measurements
Local production build, headed Chromium, Intel UHD Graphics laptop, 2026-12-31. **No physical phone was tested.**

| Case | FPS avg / min (vsync) | Draw calls | Triangles | Model load |
|---|---|---|---|---|
| 1920×1080 | 60 / 59 | 39–50 | 48.7k–52.3k | 0.3 s |
| 1366×768 | 60 / 58 | 39–50 | 48.7k–52.3k | 0.2 s |
| Pixel 7 emulation, 4× CPU slowdown, 9 Mbps | 59 / 55 | 38–46 | 48.3k–50.9k | 4.6 s (page ready 7.8 s) |

The Pixel 7 row still uses the laptop GPU, so it says nothing about phone GPU performance.
Transfer: GLB 4.13 MB (0.97 MB gzipped), Three.js chunk 656 kB (168 kB gzipped), loaded only for `?town=3d`.

### Instancing, merging, LOD, culling
Uncapped frame rate at 1920×1080, three runs of 20 s each (`?optimize=none|instance|merge`):

| Mode | Draw calls | Median FPS |
|---|---|---|
| none | 76–83 | 68–75 |
| **instance** (default) | 46–49 | 71–95 |
| merge (instancing + merge by material) | 27 | 50–54 |

- Instancing repeated trees and lanterns is the default.
- Merging cuts draw calls further but loses frustum culling and was slower here. It also coincided with WebGL context loss in 2 of 3 earlier uncapped runs; cause not established. It is not the default.
- LOD: not used. The orthographic camera keeps objects at a constant screen size and the town is about 55k triangles.
- Culling: Three.js frustum culling applies to the one-off meshes. Instanced sets are culled as a whole.

## Validation
- Khronos glTF Validator 2.0.0-dev.3.10: 0 errors, 0 warnings.
- `tests/town3d.test.mjs` checks colliders against the GLB geometry and that every NPC is reachable.
- `e2e/town3d.spec.ts` covers load, errors, default route, keyboard, touch, viewports and context recovery.

## Known limitations and gaps
- Not tested on real iOS or Android devices, Safari, or Firefox. WebKit runs in CI only.
- Characters are placeholder shapes copied from P1, not authored sprite sheets.
- Colliders are boxes and circles; bushes, flowers and grass are walk-through. NPCs are walk-through, as in P1.
- Players behind buildings show as a faded silhouette; buildings do not fade out.
- No zoom or camera rotation. No sound, portal travel or building interiors.
- The repository has no lockfile, so dependency versions can drift.

## Release note
Merging to `main` triggers the GitHub Pages workflow, which would publish this preview at `/Aetheria/?town=3d`.
