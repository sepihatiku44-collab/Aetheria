# AETHERIA CHRONICLES — GAME DESIGN DOCUMENT

**Version:** 1.0 (planning baseline)  
**Date:** 2026-12-31  
**Status:** Proposed; no implementation, testing, deployment, or repository audit has occurred.  
**Genre:** Original 2D HD Chibi Fantasy Hybrid Action MMORPG  
**Platforms:** Desktop browser and mobile browser  
**Working title:** Aetheria Chronicles (rename before publishing if needed)

> This is a design specification for Claude Code/Codex, not a claim that any feature has been built. Existing repositories must be audited before changes.

## 1. Product Vision

Create an accessible, social, visually polished browser MMORPG with hand-painted 2D chibi characters, a connected world of distinct zones, optional auto-attack, manually aimed skills, dodge-based boss encounters, companions, crafting, guilds and an evolving economy. A player should be able to log in, meet friends in a bustling capital, explore, fight, collect loot, improve a character, and return with progress intact.

### 1.1 Pillars
1. **Expressive action:** approachable optional auto-attack, meaningful manual positioning and skills.
2. **Persistent progression:** reliable character, quest, inventory and pet persistence.
3. **Shared world:** social hubs, parties, guilds and cooperative encounters.
4. **Beautiful but performant:** crisp chibi animation, layered scenes and scalable VFX.
5. **Fair economy:** server-controlled items/currencies and cosmetics-first monetization.

### 1.2 Audience and session
- Casual and mid-core players; 10–30-minute sessions; desktop and mobile.
- Cooperative PvE is primary; opt-in PvP is secondary.
- English-first localization architecture; Malay can be added through translation dictionaries.
- Accessible controls, scalable text, reduced motion/VFX and color-independent indicators.

### 1.3 MVP scope vs long-term scope
**MVP vertical slice:** one capital plaza, one beginner field, one class, 3 monster types, 1 boss, 3 NPCs, 1 quest chain, basic inventory/equipment, EXP, optional auto-attack, 2 manual skills, dodge, one pet cosmetic/follower, two-player multiplayer and cloud save.  
**Early access:** 3 regions, 3 classes, 1 dungeon, party, guild basics, crafting and trading after anti-abuse validation.  
**Full vision:** 10 regions, 6 classes with 12 advanced paths, multiple pets, auction, guild war, world bosses, raids, seasons and Hall of Fame.

## 2. Game Loop and Player Journey

### 2.1 Core loop
Explore zone → accept quest → engage monsters → dodge/use skills → collect server-generated rewards → upgrade gear/skills → unlock zones → party/dungeon → repeat.

### 2.2 First 30 minutes
- 0–3 min: sign in, select character, learn movement and interaction.
- 3–8 min: talk to Warden Lyra, visit plaza, claim starter weapon.
- 8–15 min: enter Verdant Meadow, defeat three slimes, learn attack and dodge.
- 15–22 min: unlock first active skill, collect materials, equip loot.
- 22–30 min: defeat Meadow Guardian with a telegraphed attack; return to capital for quest reward.

### 2.3 Progression
- Character level 1–100; XP curve must be configurable and playtested, not hard-coded across scenes.
- Job advancement at proposed levels 30 and 70 (subject to balancing).
- Primary stats: HP, MP, Attack, Magic Attack, Defense, Magic Defense, Speed, Critical Chance, Critical Damage, Haste.
- Avoid uncontrolled stat multiplication; set soft caps and diminishing returns in shared balance config.
- Death: respawn at discovered checkpoint, no premium currency loss; configurable durability/repair cost only after testing.

## 3. World Design

### 3.1 Regions
| ID | Region | Levels | Theme | Key content |
|---|---|---:|---|---|
| R01 | Aetheria Capital | 1+ | Social city | Plaza, market, guild hall, crafting, portals |
| R02 | Verdant Meadow | 1–10 | Green plains | Tutorial slimes, Meadow Guardian |
| R03 | Moonshade Forest | 10–20 | Luminous woodland | Mushroom creatures, Ancient Tree dungeon |
| R04 | Whispering Marsh | 20–30 | Poisonous wetland | Antidote quest, bog boss |
| R05 | Crimson Canyon | 30–40 | Rocky desert | Burrowers, canyon dungeon |
| R06 | Frostveil Highlands | 40–50 | Snow and ice | Freeze mechanics, frost giant |
| R07 | Ancient Wildwood | 50–60 | Giant ancient forest | Elite guardians, gathering |
| R08 | Azure Coast | 60–70 | Tropical shore | Fishing, sea caves |
| R09 | Emberfall Volcano | 70–85 | Lava and ash | Fire resistance, volcanic raid |
| R10 | Celestial Isles | 85–100 | Floating islands | Endgame trials and world bosses |

Level bands are design targets, not final balance commitments.

### 3.2 Zone architecture
- Each region contains named zones, each zone is a server room or room instance.
- Capital plaza is the social hub. Field zones can have multiple shards if capacity is reached.
- Portal records define source zone, destination zone, spawn location, unlock conditions and fees (if any).
- Players can click a discovered waypoint to teleport; server validates discovery and requirements.
- On room transfer, persist authoritative state, issue a short-lived transfer token, join destination, and avoid duplicate character sessions.
- Loading screen displays region name, lore and progress; no full-world asset preload.

### 3.3 Map layers and art
Recommended Tiled layers (back to front): Ground, GroundDetails, Paths, Water, LowProps, Collision, Navigation, Interactables, SpawnPoints, Portals, HighProps/Canopy, Foreground. Entity depth uses Y-position plus explicit offsets; overhead roofs/canopies can fade when obscuring player.

**Map baseline:** prototype capital 100×100 logical tiles, 32 px tiles (3200×3200 world pixels). Final map sizes are determined by memory and gameplay testing. Use camera culling, texture atlases, tile chunking when needed, and spatial indexing.

**Map metadata schema:** `zoneId`, `tilesetIds`, `bounds`, `spawnPoints`, `portals`, `npcSpawns`, `monsterSpawns`, `safeAreas`, `musicId`, `weatherProfile`, `navigationGridVersion`.

### 3.4 World-map UI
- Tabs: This Zone / World Map; zoom and pan; discoverable fog-of-war.
- Region cards: level range, discovered status, NPCs, monsters, dungeons and waypoints.
- Player location indicator, party markers, quest marker, optional path guidance.
- Clicking a zone previews it; teleport only through valid unlocked waypoints.
- Never trust a client click to authorize movement or teleport.

## 4. Character System

### 4.1 Classes
| Base class | Role | Advanced paths |
|---|---|---|
| Swordsman | Tank / melee | Knight, Berserker |
| Mage | Ranged magic / AoE | Archmage, Warlock |
| Archer | Ranged physical | Ranger, Sniper |
| Assassin | Burst / mobility | Shadowblade, Ninja |
| Cleric | Heal / support | Priest, Monk |
| Summoner | Companion combat | Beastmaster, Spiritcaller |

Only Swordsman is required in the vertical slice; others are data-driven future content.

### 4.2 Animation and equipment
- 8 directions: N, NE, E, SE, S, SW, W, NW.
- Animation states: idle, walk, run, basicAttack, cast, skill, dodge, hit, death, revive, emote, interact.
- Proposed frame source: 128×128 or 256×256 transparent sprites; optimize atlases and texture memory after device profiling.
- Layered character slots: body, hair, face, armor, head, weapon, back accessory, aura, shadow.
- All layers share frame timing, pivot/anchor, directional state and atlas naming rules.
- Animation fallback rules: missing diagonal attack can use nearest authored direction only if art director approves.
- Prefer Spine-style skeletal animation or authored spritesheets based on actual asset pipeline and licensing; do not mix pipelines arbitrarily.

### 4.3 Equipment
Slots: weapon, offhand, helmet, armor, gloves, boots, accessory1, accessory2, cosmetic outfit, back cosmetic. Item definition is immutable reference data; owned item instances store owner, upgrade level, roll seed, bind state and durability (if enabled). Item rarity: Common, Uncommon, Rare, Epic, Legendary, Mythic (last tier post-launch).

## 5. Hybrid Combat Design

### 5.1 Controls
**Desktop:** WASD movement; left click basic attack or select target; keys 1–6 active skills; Space dodge; E interact; Tab cycle targets; M map; I inventory. Remappable controls.  
**Mobile:** virtual joystick; large Attack button; 3–4 contextual skill buttons; Dodge button; target lock and interact buttons; safe-area-aware layout.

### 5.2 Optional auto-attack
- Toggle on/off in settings; disabled by default for PvP and challenge content unless separately balanced.
- Auto-attack performs only basic attacks against an eligible nearby target, respecting range, line-of-sight, cooldown, weapon and server checks.
- Auto-attack **never** automatically casts manual skills, dodges, moves across unsafe terrain, accepts quests, loots protected rewards or spends currency.
- Cancel auto-attack on explicit target loss, crowd control, death, safe-zone entry, map transition or user cancel.

### 5.3 Manual skills
- Skill targeting: self, single-target, directional cone, projectile, ground-targeted AoE, channel and support.
- Every skill has server-defined mana/stamina cost, cooldown, range, cast time, hit shape, damage coefficient, effects and interrupt rules.
- Client predicts only safe cosmetic effects; server decides hits and outcomes.
- Skill slots initially 4 active + basic attack + dodge; grow later after usability testing.

### 5.4 Dodge and stamina (starting values for tuning)
- Stamina max 100; dodge cost 25; duration 180 ms; travel ~120 px; cooldown 600 ms; invulnerability 150 ms; regeneration 18/s after 600 ms delay.
- Invulnerability does not protect against explicitly marked unavoidable mechanics.
- Server validates stamina, cooldown, displacement, collision and iframe windows; latency compensation is bounded.
- Dodge values must be balance-config driven and playtested on mobile networks.

### 5.5 Combat calculation (illustrative)
`raw = abilityPower × (attackStat / (attackStat + defenseFactor × targetDefense))`  
`final = max(1, round(raw × elementalMultiplier × criticalMultiplier × PvPModifier))`  
This is a **placeholder model**, not final tuning. Define deterministic server rounding, defense caps, mitigation floors, damage types and test vectors before production.

### 5.6 Enemy AI
Finite-state machine: Idle → Patrol → Detect → Chase → Windup → Attack → Recover → Chase/Return → Death. Each enemy has leash radius, aggro rules, collision, threat table (for party encounters), attack telegraphs and server-owned respawn timers.

### 5.7 Boss design
MVP Meadow Guardian: 3 attacks (frontal cone, radial stomp, charge), 2 phases at 100–50% and <50% HP, readable telegraphs, clear recovery windows, cooperative scaling with a capped formula. Boss must remain beatable with keyboard and mobile controls. Rewards generated once per eligible participant with anti-duplication transaction IDs.

### 5.8 PvP
Post-MVP, opt-in arena only. Separate PvP modifiers, CC diminishing returns, anti-grief rules, combat logs and matchmaking rating. Never allow open-world forced PvP in starter areas.

## 6. Pet and Companion System

- Collection inventory with pet species, rarity, level, XP, abilities and cosmetics.
- MVP: one cosmetic follower; Early access: one combat pet; Full vision: up to three active pets after performance/balance testing.
- Pet AI modes: Follow, Assist, Defensive, Passive. No client authority over damage or item creation.
- Evolution consumes defined materials in an atomic server transaction; duplicate request protection.
- Pet rendering and network updates must be aggressively culled when many players congregate.

## 7. Quests, NPCs and Activities

- Quest types: dialogue, defeat, collect, escort, discover, dungeon, crafting, daily, weekly.
- Quest state: locked, available, active, ready_to_turn_in, completed, repeatable_cooldown.
- Quest objectives are incremented by authoritative events, not client-supplied counts.
- NPC roles: quest giver, merchant, trainer, blacksmith, pet keeper, bank, guild registrar, teleporter.
- Life skills (post-MVP): fishing, mining, gathering, cooking, alchemy, smithing.
- Events (post-MVP): world boss, seasonal festival, guild war, cooperative defense, fishing contest, treasure hunt, raid, Hall of Fame season.

## 8. Economy and Monetization

- Two currencies: Gold (earned) and Diamonds (premium). Do not enable premium purchases until accounting and reconciliation are tested.
- Cosmetic-first monetization; avoid selling direct PvP advantages.
- All wallet changes append to immutable currency ledger with transaction id, source, reason, before/after balances and server timestamp.
- Trading requires escrow/atomic settlement, eligibility checks, rate limits, audit trails and rollback handling.
- Auction listings require server validation, escrowed items, fees, expiry and idempotent purchase processing.
- Premium payments require provider webhook signature verification, idempotency keys, server-side fulfillment and refunds/chargeback policy.
- Never expose service-role credentials or allow browser updates to authoritative wallet balances.

## 9. Multiplayer Architecture

### 9.1 Components
```text
Browser (React UI + Phaser client)
    | HTTPS (Auth/API)        | WSS (Gameplay)
    v                         v
Supabase Auth/API         Node.js + Colyseus Gateway
    |                         |
    v                         +-- CapitalRoom shards
PostgreSQL                   +-- FieldRoom shards
    ^                         +-- DungeonRoom instances
    |                         |
    +----- Trusted Persistence / Economy Services

Object Storage/CDN: versioned sprites, atlases, tilemaps, audio
```

### 9.2 Room model
- One authoritative simulation per room, with room ownership and character-session locking.
- Start at 10–20 server simulation ticks/sec and tune from measurements; send state deltas at measured appropriate rates.
- Client interpolation for remote entities, bounded prediction/reconciliation for local movement.
- Spatial interest management; players receive nearby entity updates, not the entire region.
- Target 100 concurrent users **across rooms**, not 100 in one scene; test with simulated real combat and pet load.
- Rooms have capacity budgets based on CPU, memory, bandwidth and mobile client rendering.

### 9.3 Critical messages
Client → Server: `MoveInput`, `BasicAttackRequest`, `CastSkillRequest`, `DodgeRequest`, `InteractRequest`, `PortalRequest`, `ChatSend`, `InventoryAction`.
Server → Client: `StateDelta`, `CombatResult`, `EntitySpawn`, `EntityDespawn`, `QuestUpdate`, `InventoryUpdate`, `RoomTransfer`, `ErrorResponse`.
Every message has protocol version, bounded payload, validated schema, rate limit and relevant sequence/request ID.

### 9.4 Disconnect and recovery
- On disconnect, preserve last confirmed state and mark session as reconnectable for a short grace period.
- On reconnect, authenticate, resolve duplicate session, rejoin appropriate room and send authoritative snapshot.
- Never replay purchases or loot grants without idempotency checks.
- On room transfer failure, recover to last confirmed safe spawn; prevent duplicated room membership.

## 10. Database Design (Supabase PostgreSQL)

### 10.1 Core tables
| Table | Key fields | Notes |
|---|---|---|
| `profiles` | user_id PK/FK, display_name, created_at | Public-safe profile |
| `characters` | id PK, user_id FK, class_id, level, xp, zone_id, x, y, version | One row per character; optimistic version |
| `character_stats` | character_id PK, hp, mp, stamina, stat allocations | Validated server writes |
| `item_definitions` | id PK, type, rarity, stat_json, version | Read-only content data |
| `inventory_items` | id PK, character_id FK, item_definition_id FK, quantity, slot, upgrade_level | Unique constraints, inventory bounds |
| `equipment_slots` | character_id FK, slot, inventory_item_id FK | Ownership validation |
| `skill_unlocks` | character_id FK, skill_id, rank | Skill progression |
| `quest_progress` | character_id FK, quest_id, state, counters_json, updated_at | Server event increments |
| `pet_instances` | id PK, owner_character_id FK, species_id, level, rarity, active_slot | Max active slots enforced |
| `waypoint_unlocks` | character_id FK, waypoint_id, unlocked_at | Teleport permissions |
| `guilds` | id PK, name UNIQUE, leader_character_id FK | Roles and permissions |
| `guild_members` | guild_id FK, character_id FK, role | Membership constraints |
| `friendships` | requester_id FK, recipient_id FK, status | Social graph |
| `currency_wallets` | character_id PK, gold_balance, diamond_balance, version | No client writes |
| `currency_ledger` | id PK, character_id FK, currency, delta, reason, idempotency_key UNIQUE | Immutable accounting |
| `trade_transactions` | id PK, status, participants, created_at | Escrow + audit |
| `auction_listings` | id PK, seller_id, item_id, price, status, expires_at | Post-MVP |
| `purchase_transactions` | id PK, provider_event_id UNIQUE, status, amount | Verified payment events |
| `audit_logs` | id PK, actor_id, action, metadata, created_at | Retention and access policy |

### 10.2 Security and migrations
- RLS on user-facing tables, with explicit least-privilege policies.
- Service-role keys restricted to backend; never ship in client bundles.
- Server-only SQL functions for atomic item grants, inventory moves, trades and currency changes.
- All migrations version-controlled in `supabase/migrations/` and tested on disposable DB.
- Backups and restore drills before economy/premium launch.
- Use migrations for schema evolution, data backfills and safe rollback/forward recovery.
- Respect data minimization, privacy notices, retention/deletion policies and applicable laws.

## 11. Frontend and Rendering Architecture

### 11.1 Client boundaries
- React: login, character select, HUD, inventory, quest log, map, chat, settings, shop.
- Phaser: scene graph, sprites, animation, physics/collision, camera, particles, input and world interaction.
- Shared TypeScript types: protocol, content definitions and deterministic combat test fixtures.
- Event bus between React and Phaser with typed events and explicit lifecycle cleanup.

### 11.2 Asset pipeline
- Original source art → export frames/atlases → validate transparent pixels, pivots and animation naming → texture compression/atlas packing → hashed CDN assets.
- Use texture atlas pages sized to device GPU limits; avoid huge uncompressed atlases.
- Lazy-load zone-specific assets and prefetch likely destination; unload unused assets.
- Art direction: painted HD chibi with readable silhouettes, coherent light direction, consistent shadow/pivot and restrained bloom.
- Blender can render props to 2D sprite sheets; final gameplay remains fully 2D.

### 11.3 Performance targets (acceptance goals, not measured claims)
- Desktop target 60 FPS at representative resolution; mobile target 30–60 FPS depending on device class.
- Prototype budget: measure first-frame load, zone-transition time, GPU texture memory, network bytes/sec, p95 server tick and browser heap.
- Disable or reduce ambient particles, shadow effects and pet cosmetic updates in crowded zones.
- Test physical iOS Safari and Android Chrome; simulator success alone is insufficient.

## 12. Security and Anti-Cheat

- Validate movement speed, collision, portal access, attack rate, range, cooldown, resource cost, line of sight and inventory ownership server-side.
- Rate-limit login, chat, skill requests, trades, auction and wallet APIs.
- Sanitize player-visible text; prevent XSS, impersonation and spam.
- Use server timestamps and trusted monotonic simulation time for cooldowns; never trust client clock.
- Detect impossible progression, item duplication, negative balances and unusual transaction bursts.
- Keep structured audit logs, alerts and moderation workflows.
- Do not store raw payment card details.

## 13. Testing and Release Gates

### 13.1 Automated tests
- Unit: combat formulas, cooldowns, stamina, skill target validation, inventory limits, quest transitions.
- Integration: login → join room → attack → loot → save → reconnect; zone transfer; atomic trade; idempotent reward.
- Property/invariant: balances never negative; items cannot have two owners; unique active session; no duplicated quest reward.
- E2E: desktop and mobile login, map, movement, combat, UI and logout.
- Load: staged 10 → 25 → 50 → 100 concurrent simulated users with representative movement, combat and pet behavior.

### 13.2 CI gates
Lint, TypeScript typecheck, unit tests, server integration tests, client build, dependency audit, asset validation, migration smoke tests. Do not merge/deploy if critical gates fail.

### 13.3 Release controls
- Feature branch → pull request → CI → human review → staging smoke test → explicit approval → production deployment.
- Backward-compatible protocol and migrations where possible; release flags for incomplete systems.
- Document rollback, backup and incident response.
- **Never merge or deploy without user approval.**

## 14. Development Roadmap

| Phase | Scope | Indicative duration | Exit criteria |
|---|---|---|---|
| P0 | Repo audit, GDD, architecture, asset inventory, CI plan | 1–2 weeks | Approved architecture and risks |
| P1 | Phaser bootstrap, capital map, 8-way character, camera, collision, UI | 2–4 weeks | Stable single-player walkable capital |
| P2 | Meadow, monsters, skills, dodge, boss, quest, loot | 3–5 weeks | End-to-end PvE loop passes tests |
| P3 | Auth, Colyseus rooms, movement sync, reconnect, persistence | 3–6 weeks | Two players interact and recover safely |
| P4 | Inventory/equipment, party, first pet, crafting, economy foundations | 6–10 weeks | Server-authoritative progression and transactions |
| P5 | 3 regions, classes, dungeon, guild basics, early access QA | 8–16+ weeks | Load/security/mobile gates pass |
| P6 | 10 regions, advanced classes, auction, guild war, events, monetization | Ongoing | Release by independent feature gates |

Durations are rough planning ranges, not promises. Solo development, art production and backend operations can extend them substantially.

### 14.1 Vertical slice acceptance checklist
- [ ] Desktop and mobile browser boot without runtime errors.
- [ ] Capital zone loads with correct collision and depth ordering.
- [ ] Chibi character walks/idle in 8 directions; pivots align.
- [ ] NPC dialogue and quest interaction work.
- [ ] Portal loads Meadow and returns safely.
- [ ] Three enemy types and one boss function server-authoritatively.
- [ ] Basic attack, two manual skills, dodge and optional auto-attack work.
- [ ] Inventory, EXP and quest rewards survive logout/reconnect.
- [ ] Two players see one another with acceptable interpolation.
- [ ] CI and automated regression suite pass.
- [ ] Real mobile device performance is recorded.
- [ ] No merge or deploy without approval.

## 15. Repository Structure

```text
fantasy-mmorpg/
├── apps/
│   ├── web/
│   │   ├── src/game/{scenes,entities,systems,maps,animation,input}/
│   │   ├── src/{components,ui,services,styles}/
│   │   └── public/assets/{characters,monsters,pets,tilesets,maps,vfx,audio}/
│   └── server/src/{rooms,combat,ai,economy,persistence,auth,network}/
├── packages/{shared-types,game-config,network-protocol}/
├── supabase/{migrations,seed}/
├── docs/{GAME_DESIGN,ARCHITECTURE,WORLD_MAP,CHARACTER_SYSTEM,COMBAT_SYSTEM,MULTIPLAYER,DATABASE,ROADMAP}.md
├── tests/{unit,integration,e2e,load}/
└── .github/workflows/
```

## 16. Claude Code / Codex Execution Contract

1. **Audit before editing:** inspect repository tree, package manifests, git status, existing assets, CI and deployed environment. Report findings; do not assume a clean repo.
2. **Plan first:** write implementation plan with changed files, schema migrations, risks, tests and acceptance criteria. Ask for approval before implementing major scope.
3. **One vertical slice at a time:** implement P1 before P2; do not scaffold every future feature as fake working functionality.
4. **Server authority:** do not put currency grants, authoritative damage, item creation or paid fulfillment in browser code.
5. **Asset provenance:** use original or properly licensed assets; track sources and license metadata.
6. **Verification:** run typecheck, lint, tests and build; report actual commands and results; never claim PASS without execution.
7. **Git discipline:** work in a separate branch; commits should be reviewable; no merge or deploy without explicit confirmation.
8. **Report:** summary, files changed, test evidence, limitations, security/performance implications, next proposed step.

### 16.1 First agent instruction (copy/paste)

```text
Read GAME_DESIGN.md as the product source of truth. Start with P0 only.
Audit the actual repository, dependencies, source code, assets, GitHub Actions,
Supabase schema and any current deployment. Do not delete or overwrite existing
project work. Produce docs/ARCHITECTURE.md, docs/ROADMAP.md and a concrete P1
implementation plan with file-level changes, test plan, risks and acceptance
criteria. Work on a separate branch if authorized. Do not merge or deploy.
Do not claim tests have passed unless you have run them. Wait for my approval
before implementing P1.
```

## 17. Open Design Decisions

1. Confirm final game title and branding.
2. Confirm whether mobile is a launch requirement or beta requirement.
3. Confirm initial art pipeline: frame-by-frame sprites vs skeletal animation.
4. Confirm character appearance customization and equipment visibility.
5. Confirm whether PvP is opt-in only (recommended).
6. Confirm initial target hosting budget and geographic server region.
7. Confirm whether pet combat is MVP or early-access scope (recommend early access).
8. Confirm monetization model and payment provider before premium economy implementation.

---
**End of GDD v1.0.** This document is an implementation planning baseline and should evolve through versioned design decisions and verified tests.