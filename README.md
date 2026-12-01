# Lyniq / T&T Economic Sandbox

Dependency-free portfolio and reproducible experimental economy. Website target: https://www.lyniq.net. Model v0.1 is synthetic and uncalibrated; it does not forecast the real T&T economy.

## Run

Node 22+ (the development machine has bundled Node 24 on C:). No install required.

```
node --test sandbox/engine.test.mjs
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

Production output contains only six static files. The model requires no account, database, API key, external font, or external script. Export files stay on the visitor's device. The user guide and methodological limitations are part of the website.

## Deployment
Reuse Vercel project lyniq-net, prj_PbiBXmuRvDqOe1BQEJ0afSOp1yYI. Keep verified domain assignments and apex redirect. vercel.json explicitly selects a static build and removes legacy cron declarations. Do not run legacy migrations or use the old dependency setup.

All old tracked application files are replaced on the project branch; Git history remains recoverable. Database deletion is a separate gated task documented in the worklog.
