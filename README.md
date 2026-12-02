# Lyniq / T&T Economic Sandbox

Portfolio and reproducible experimental economy at https://www.lyniq.net. The guided interface follows Choose → Run → Explore, with optional detailed controls and a popup linking to the full methodology. Model v0.3 has 10,000 households and 500 firms. It remains synthetic and uncalibrated; it does not forecast the real T&T economy.

## Run

Node 22+ (the development machine has bundled Node 24 on C:). The frontend needs no packages. The owner cloud API uses the locked postgres and bcryptjs dependencies; install with pnpm install --frozen-lockfile --ignore-scripts when testing the server.

```
node --test sandbox/*.test.mjs server/*.test.mjs
node tools/benchmark.mjs
node sandbox/reproduce.mjs
node tools/build.mjs
node tools/serve.mjs
```

Open http://127.0.0.1:4173. On this user's machine do not invoke PATH's Node: it points at prohibited S:. Use the bundled C: runtime described in project-notes/HANDOFF.md.

## Contents
- sandbox/engine.mjs: deterministic agent model and integer-cent ledger
- sandbox/worker.mjs: background simulation and paired-seed comparison
- sandbox/app.mjs: dashboard and exports
- sandbox/engine.test.mjs: independent ledger replay, scenario and stress tests
- sandbox/findings.json: generated, reproducible model-only findings
- project-notes/: legacy inventory, audit worklog and handoff

Production output contains eight static frontend files and a separate owner-only cloud API. Persistence supports browser IndexedDB, portable JSON checkpoints and authenticated Neon checkpoints/private findings. Successful owner login/save/load still requires end-to-end verification with the user's existing account; no credential was reset or bypassed. Run/pause/resume/stop operate at monthly boundaries. A 20-second execution budget and visibility pause prevent claims of continuous background execution. Each run retains its latest checkpoint; older run records remain locally. The ledger retains only the last month to bound memory. Twenty-one tests cover archived/current engine accounting, stress/recovery, worker lifecycle and cloud contracts. These are implementation checks, not historical validation.

## Deployment
Reuse Vercel project lyniq-net, prj_PbiBXmuRvDqOe1BQEJ0afSOp1yYI. Keep verified domain assignments and apex redirect. vercel.json explicitly selects a static build and removes legacy cron declarations. Do not run legacy migrations or use the old dependency setup.

The legacy frontend replacement remains recoverable in Git history. The continuation explicitly forbids repeating cleanup. Preserve all current databases and shared resources. Cloud end-to-end owner verification and dated historical calibration remain unfinished; see project-notes/HANDOFF.md and REQUIREMENTS.md.

Historical diagnostic: tools/calibrate-history.mjs fits only 2011�2016; tools/evaluate-history.mjs checks frozen hashes before scoring. The app shows revised-data national GDP comparisons, source vintages, errors and a naive baseline. This is not original-vintage or genuinely blind validation. See project-notes/history and the latest HANDOFF.md.
