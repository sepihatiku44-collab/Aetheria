# Phase P1 — Implementation Plan (approval required)
Status: Proposal only; DO NOT implement until approved.

## Objective
Build a small, polished, **single-player** walkable Capital Town prototype for desktop and mobile browsers. No login, live multiplayer, real wallet or payments in P1.

## File-level plan
1. Root `package.json`, `package-lock.json`, `tsconfig.base.json`, `.gitignore`, `.editorconfig`: npm workspace setup and strict TS.
2. `apps/web/package.json`, `apps/web/index.html`, `apps/web/vite.config.ts`, `apps/web/tsconfig.json`: Vite React Phaser app.
3. `apps/web/src/main.tsx`, `App.tsx`, `styles.css`: app shell, responsive game container and UI overlay.
4. `apps/web/src/game/Game.ts`, `scenes/BootScene.ts`, `scenes/CapitalScene.ts`: Phaser lifecycle, preload, camera, render loop.
5. `apps/web/src/game/entities/Player.ts`, `input/InputController.ts`, `input/VirtualJoystick.ts`: keyboard and touch movement, direction, animation hooks.
6. `apps/web/src/game/maps/capital.json`, `public/assets/tilesets/*`: original placeholder 32px tilemap with collisions, spawn and three NPCs.
7. `apps/web/src/game/systems/InteractionSystem.ts`, `ui/NpcDialog.tsx`: interaction within range and dialog close/confirm.
8. `packages/shared/src/*`: typed scene/UI event contracts and map definitions.
9. `apps/web/src/**/*.test.ts`, `.github/workflows/ci.yml`: unit tests, lint, typecheck, production build checks.
10. `docs/ASSET_PROVENANCE.md`: licenses and source of every placeholder asset.

## Implementation order
P1-A: Bootstrap, typecheck, CI skeleton, browser smoke test.
P1-B: Capital tilemap, collision, camera bounds, spawn.
P1-C: Player movement 8 directions, animations/pivots and Y sorting.
P1-D: NPC dialog, UI bridge and controls.
P1-E: Mobile joystick/safe area, physical-device QA and optimization.
Do not scaffold Colyseus/Supabase as if functional; defer real integration to P3.

## P1 acceptance criteria
- Page boots on desktop and mobile viewport without console errors.
- One player moves using WASD and touch joystick; 8 direction states resolve.
- Collision blocks buildings/obstacles; player cannot exit map bounds.
- Camera follows player and respects bounds.
- Three NPCs can be interacted with within range.
- Game resize/orientation handles viewport and safe area.
- Asset license manifest is complete.
- Lint, TS, unit tests and build pass with captured command output.
- Test on actual iOS Safari and Android Chrome, record FPS and any limitations.
- No production deployment, merge, schema modification or paid service activation.

## Risks and mitigations
- Mobile Safari FPS: cap particles and atlas sizes; profile on real hardware.
- Art scope: original placeholders first, final sprites after pipeline decision.
- Scene/UI lifecycle leaks: typed bridge with teardown tests.
- AI-generated asset inconsistency: maintain pivot/scale/naming checks.
- Dependency compatibility: pin versions after install; do not assume latest API compatibility.

## P1 approval gate
Owner must explicitly say 'Approve P1 implementation'. Until then this document is planning only.
