# Lyniq / T&T Economic Sandbox

Dependency-free portfolio and reproducible experimental economy. Website target: https://www.lyniq.net. Model v0.2 has 10,000 households and 500 firms. It remains synthetic and uncalibrated; it does not forecast the real T&T economy.

## Run

Node 22+ (the development machine has bundled Node 24 on C:). No install required.

```
node --test sandbox/*.test.mjs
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

Production output contains seven static files. Current persistence is browser IndexedDB plus portable JSON checkpoints, not Neon cloud persistence. Run/pause/resume/stop operate at monthly boundaries. A 20-second execution budget and visibility pause prevent claims of continuous background execution. Each run retains its latest checkpoint; older run records remain locally. The ledger retains only the last month to bound memory. The seven v0.1 tests remain archived against engine-v1; six v0.2 engine tests and one worker control/recovery test are additional implementation checks, not historical validation.

## Deployment
Reuse Vercel project lyniq-net, prj_PbiBXmuRvDqOe1BQEJ0afSOp1yYI. Keep verified domain assignments and apex redirect. vercel.json explicitly selects a static build and removes legacy cron declarations. Do not run legacy migrations or use the old dependency setup.

All old tracked application files were replaced on the project branch; Git history remains recoverable. The continuation explicitly forbids repeating cleanup. Preserve all current databases and shared resources. Existing-Neon authenticated cloud persistence and dated historical calibration remain unfinished; see project-notes/REQUIREMENTS.md.
