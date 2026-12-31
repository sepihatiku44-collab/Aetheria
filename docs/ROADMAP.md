# Aetheria Chronicles — Verified Roadmap
Status: P0 planning only | Reference: root GAME_DESIGN.md

## Repository baseline
As audited: main contains README.md only; docs/game-design contains README.md and GAME_DESIGN.md. No runnable project or CI. This roadmap does not imply implementation.

| Phase | Deliverables | Exit gate | Indicative duration |
|---|---|---|---|
| P0 Audit & design | Verified repo audit, architecture, P1 file plan, risks | Human approval of plan | 1–2 weeks |
| P1 Walkable Capital | React/Vite/Phaser bootstrap, original placeholder tiles, player 8-way movement, collision, camera, NPC interaction, responsive controls | Browser build, tests, keyboard and touch QA | 2–4 weeks |
| P2 PvE loop | Meadow zone, 3 monsters, 1 boss, 2 skills, optional auto-attack, dodge, quest/loot prototypes | Combat unit tests and playable loop | 3–5 weeks |
| P3 Authoritative multiplayer | Auth, Colyseus, 2-player room, server-owned combat, reconnection, persistence | Two-user E2E and anti-dupe tests | 3–6 weeks |
| P4 Progression & social | Equipment, inventory, pet follower, party, crafting/economy foundations | Atomic transactions and recovery | 6–10 weeks |
| P5 Early access | 3 regions, 3 classes, dungeon, guild basics, load/security/mobile QA | 100 CCU staged test, backup drill, explicit release signoff | 8–16+ weeks |
| P6 Full vision | 10 regions, 6 classes/12 advanced, guild war, auctions, seasons, monetization | Independent feature gates | Ongoing |

## Important sequencing correction
GDD vertical-slice vision includes server-authoritative combat and cloud save. P1 is intentionally a local-only movement/visual milestone; do not represent it as the completed multiplayer vertical slice. P2 local combat is provisional; P3 migrates and verifies authority server-side before public release.

## P0 acceptance
- [x] Read actual root GDD from docs/game-design.
- [x] Inspect main and docs/game-design file trees.
- [x] Confirm absent manifests/assets/workflows.
- [x] Produce architecture and P1 implementation plan in isolated branch.
- [ ] Owner approves architecture and P1 scope.
- [ ] Decide target minimum iPhone/Android devices and art pipeline.

## Release governance
No merge, deployment, paid services, schema writes or production secrets without explicit approval. Feature branches, reviewable commits and CI gates required before integration.

## First measurable targets (proposed, not measured)
P1: stable walkable Capital, keyboard and touch, no runtime errors, original placeholders, passing lint/typecheck/tests/build.
P3: two players see movement and recover from disconnect.
P5: 100 total concurrent users across zone rooms, tested with realistic combat load.
