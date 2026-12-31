# Aetheria Chronicles — Technical Architecture
Version: P0 v1.0 | Status: Proposed, not implemented | Source: GAME_DESIGN.md on docs/game-design

## 1. Verified repository baseline (2026-12-31)
- Repository: sepihatiku44-collab/Aetheria; default branch main.
- main tree: README.md only (content `# Aetheria`).
- docs/game-design tree: README.md and GAME_DESIGN.md only.
- No package manifests, game source, assets, workflows, Supabase migrations or runtime infrastructure present in audited trees.
- No tests or build can be run yet. Deployment configuration cannot be inferred from repository contents.
- This planning branch inherits the GDD from docs/game-design. Do not merge/deploy without approval.

## 2. Architecture decision records
### ADR-001: TypeScript monorepo
Use npm workspaces initially (minimal tooling); separate apps/web, apps/server, packages/shared, packages/config. Avoid speculative microservices.
### ADR-002: 2D renderer and UI
Phaser 3 for world simulation/rendering, React for UI, Vite for build. Typed event bridge, no duplicated game authority in React.
### ADR-003: Multiplayer authority
Node.js + Colyseus rooms. Server owns position validation, collision, combat, loot, quests, currency and inventory. Client sends input intentions, never resulting state.
### ADR-004: Persistence
Supabase Auth + PostgreSQL with versioned migrations. Trusted backend persists state via least-privilege credentials; RLS on client-readable data. Never expose service role keys.
### ADR-005: World topology
Zone-based rooms: Capital and Meadow in vertical slice. Server-authorized portals; room handoff with single active character session, transfer token and recovery spawn.
### ADR-006: Deployment boundaries
Static frontend hosting + persistent WebSocket-capable Node hosting + Supabase. Providers and region remain undecided; no deployments in P0.
### ADR-007: Shared contracts
Versioned schemas for input commands and authoritative snapshots; runtime validation, request IDs, replay/idempotency protection.

## 3. Component boundaries
```text
Browser
  React (auth, menus, HUD) <-> typed event bus <-> Phaser (scenes, input, visuals)
       | HTTPS                                  | WSS
       v                                        v
 Supabase Auth                           Colyseus Gateway/Rooms
       |                                        |
       +------ verified identity --------------+
                                                |
                                    combat / AI / quests / inventory
                                                |
                                      persistence repository
                                                |
                                         Supabase PostgreSQL
CDN/static host -> versioned original sprites, atlases, maps and audio
```

## 4. Proposed repository layout
```text
apps/web/src/{game,ui,services,styles}
apps/web/public/assets/{characters,tilesets,maps,vfx,audio}
apps/server/src/{rooms,systems,auth,persistence,protocol}
packages/shared/src/{schemas,types,events}
packages/config/src/{combat,world,characters}
supabase/{migrations,seed}
tests/{integration,e2e,load}
docs/{ARCHITECTURE,ROADMAP,P1_IMPLEMENTATION_PLAN}.md
.github/workflows/ci.yml
```
These paths are future proposals; do not mistake them for existing files.

## 5. Game simulation
- Input-based movement: send direction/sequence/timestamp; validate max velocity, acceleration, bounds and server collision.
- Start with measured 10–20Hz room simulation; interpolate remote players on client; bound local prediction/reconciliation.
- Spatial interest filtering by cell/grid; no global entity broadcast.
- Combat server validates target, range, LOS, cooldown, stamina, skill unlock, collision, hit and rewards.
- Optional auto-attack basic attacks only; manual skills/dodge remain explicit; auto-attack disabled for PvP by default.
- Server deterministic combat calculations and versioned balance tables; never trust client damage.
- Reconnect: reauthenticate, reject duplicate sessions, snapshot state, recover interrupted transfer.

## 6. Data model / consistency
Initial MVP tables: profiles, characters, character_stats, item_definitions, inventory_items, equipment_slots, skill_unlocks, quest_progress, waypoint_unlocks, character_sessions, currency_wallets, currency_ledger, reward_grants. Add guild/pet/trade/premium tables only in relevant later phases.
- UUID PK/FK; indexes on owner, room/zone and transaction keys.
- Character optimistic version on updates; periodic checkpoint and explicit logout/transfer persistence.
- Reward grants unique by event id; atomic inventory and wallet writes in server-controlled transactions.
- Currency ledger append-only; audit reconciliation; RLS denies client writes to economy tables.
- Backups and restoration tests required before production economy.
- Data retention and privacy notices before public launch.

## 7. Assets and rendering
- 2D HD hand-painted chibi, original/licensed only.
- Tiled JSON maps with Ground, Detail, Collision, Spawn, Portal, Foreground.
- 8-direction animations, consistent pivot and equipment layers; choose spritesheet vs skeletal pipeline in art spike.
- Y-depth sorting, occlusion/fading canopies, lazy zone loading and atlases.
- Performance budgets: desktop 60 FPS target, mobile 30–60 FPS target; measure iOS Safari and Android Chrome; not yet validated.

## 8. Security
- Supabase JWT verification at server handshake and privileged API entry points.
- Server-side schema validation, rate limiting, session locking, movement and combat checks.
- No client-side secrets, wallet writes, premium fulfillment or item minting.
- Transaction idempotency, anti-dupe invariants, structured logs, privacy-safe telemetry.
- Dependency auditing, secret scanning, least privilege and moderation tools before beta.

## 9. Testing and CI design
CI stages (future): install with lockfile -> lint -> typecheck -> unit -> integration -> build -> dependency/security checks. E2E and load in gated workflows when infrastructure exists.
Acceptance evidence: exact commands, versions, output and failure details. Never claim PASS until executed.
Test pyramid: movement bounds, combat/dodge rules, inventory invariants, room transfer/reconnect, persistence/idempotency, two-player browser E2E, real-device FPS, staged 10/25/50/100 user load.

## 10. Risks and decisions
High: solo art workload, multiplayer desync, duplicate item/currency grants, mobile memory, persistent server cost.
Mitigations: one zone/one class vertical slice, authoritative transaction design, asset budgets, staged load and device testing.
Open decisions: game title/branding, hosting region and monthly budget, frame vs skeletal animation, mobile launch minimum, PvP scope, payment provider (post-MVP).
P0 exit: owner reviews architecture, accepts P1 scope and explicitly authorizes implementation.
