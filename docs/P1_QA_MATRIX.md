# P1 Gameplay QA Matrix — pending physical verification
Updated: 2026-12-31. No deployment or merge authorized.

## Automated checks
- World geometry: expected dimensions, NPC roster, boundary/building collision, rectangle edge cases.
- Direction: 8 unique compass sectors, diagonal normalized, analog input magnitude retained.
- P1 boundary: no multiplayer or premium payment implementation.
- GitHub Actions: npm install, TypeScript/lint, unit tests, Vite production build, Playwright Chromium desktop/mobile emulation and desktop WebKit.
- Browser E2E: boot, exactly one canvas, keyboard NPC dialogue, joystick drag/release, window blur reset; mobile TALK interaction test added and pending CI.
- CI verified PASS for commit `46fe0a40`; newer commit must be verified independently.
- Important: current `lint` script performs TypeScript validation, **not ESLint**. A real lint configuration remains a follow-up.

## Manual desktop browser matrix (not yet executed)
- [ ] Boot in Chrome, Firefox and Safari; no console exceptions.
- [ ] WASD/arrows move player in all eight directions.
- [ ] Diagonal movement not faster than cardinal movement.
- [ ] Building collision prevents penetration; movement slides along edges.
- [ ] Camera follows player, remains within world boundaries.
- [ ] Talk only within range of Lyra, Rowan and Mira.
- [ ] Closing dialogue restores movement; E/Space interactions behave.
- [ ] Repeated scene/app mounts do not leak event listeners.
- [ ] Resize/orientation and reduced-motion settings remain usable.

## Physical mobile QA (not yet executed)
- [ ] iPhone Safari: touch joystick captures/release/cancel without sticking.
- [ ] Android Chrome: joystick, TALK, dialogue and camera function.
- [ ] iPhone safe-area and landscape/portrait UI do not overlap.
- [ ] Page does not unexpectedly scroll/zoom during joystick use.
- [ ] Measure 60-second FPS, dropped frames, memory symptoms and temperature.
- [ ] Record actual device model, OS, browser, orientation, build SHA and findings.

## Known limitations / follow-up
- Character graphics are procedural placeholders with 8-direction facing, not authored 8-direction animation frames.
- Capital is procedural geometry, not a Tiled JSON map or final licensed tileset.
- NPC labels, fountain occlusion, collision around NPCs and interaction ergonomics need visual inspection.
- Automated Playwright browser E2E exists; no physical-device measurements yet.
- Desktop WebKit emulation is **not** proof of iPhone Safari physical compatibility.
- Mobile Chromium emulation is **not** proof of Android physical compatibility.
- No lockfile yet; dependency reproducibility should be improved before production.
- P1 cannot be signed off until browser and device QA evidence is attached.

## Release gate
Keep feature/p1-walkable-capital isolated. No merge, deploy, paid services, or P2 start without explicit approval.
