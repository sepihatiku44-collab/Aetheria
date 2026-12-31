# P1 Browser E2E testing
Playwright Chromium desktop and Pixel 7 emulation are configured in `apps/web/playwright.config.ts`.
Run:
```bash
npm install
npx playwright install --with-deps chromium
npm run test:e2e -w @aetheria/web
```
CI runs the same commands. Emulation is **not** evidence of physical Android or iOS Safari compatibility.
The NPC interaction test uses the initial spawn position and short northward keyboard movement; tune the timing if CI reveals flakiness. Do not claim a passing test without checking the GitHub Actions run.
Physical-device checks remain in `docs/P1_QA_MATRIX.md`.
