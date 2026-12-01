# Existing project continuation — 1 December 2026, 19:51 UTC

Do not create another project or repeat the original cleanup. Preserve all current work, databases, domain access and unrelated resources. No paid resources/upgrades. Never access S:.

## Current verified state
- Checkout: this repository, branch codex/tt-economic-sandbox. Implementation commit 2151f66ef2d3b51a263e774f5212523cc17c17f2 pushed to Lost-Genius/lyniq.net.
- READY preview: https://lyniq-2ss0crpw4-lyniq.vercel.app/#sandbox, deployment dpl_3h2NsyLUGt1oDiatNuhQySjVk5xM.
- Existing Vercel project prj_PbiBXmuRvDqOe1BQEJ0afSOp1yYI, team team_C0f1JUSJzpMjtfJ0daUy7iBD. Domains lyniq.net (redirect), www.lyniq.net preserved.
- Production remains old main commit f966c413cb4e60a1b0b0805d95c74b36ca7251bb, deployment dpl_FdUfTdwR3CnEYgH2Knu42NV2Pc7A. No production promotion yet.
- v0.2: 10,000 households / 500 firms, monthly stateful accounting, pause/resume/stop, exact RNG checkpoints, IndexedDB local save and JSON export/import, bounded journal. No Neon persistence yet.
- Fourteen implementation tests passed (7 archived v0.1, 6 v0.2, 1 worker lifecycle). Benchmark in benchmark.json. Synthetic reproduced findings remain explicitly uncalibrated, including implausibly high unemployment.
- Browser verified: start, pause at month 19, reload, restore same run/month, resume through month 120, accounting zero residuals. Mobile 390px viewport override: document content/client width both 375px (scrollbar), no horizontal overflow. Override reset. Browser errors/warnings empty.
- CSV/checkpoint download buttons clicked but download event timed out and no matching file found in C:/Users/mahar/Downloads. Do not claim file export verified. The browser blocks brave://downloads/; do not bypass that security policy. No save dialog shown. Determine export issue via app functionality or user-facing fallback, not browser-internal bypass.

## Next work, in order
1. Finish export verification and strengthen imported checkpoint validation (complete finite row fields and exact agent kinds); add a practical fallback to inspect/copy exported data if needed. Check stop, checkpoint import and different scenario controls in browser.
2. Existing-Neon authenticated persistence: org org-fragrant-base-71314183 is free. Production project broad-hat-04224029, branch br-polished-boat-axqx2dre, database neondb; separate existing test sweet-rain-17944434 / br-solitary-voice-ayduvani. Public/newsroom/neon_auth/research schemas preserved. Vercel DATABASE_URL values sensitive and not decryptable: runtime mapping still unverified. Do not expose secrets. Additive schema only, bounded storage/access and rate limits; no unrestricted public writes or paid provisioning. Browser worker is not always-on compute. Measure actual cloud save/restore overhead separately.
3. Historical calibration/evaluation per REQUIREMENTS.md. Not executed. Need vintage-controlled 2011–2016 training, freeze, 2017–2019 held-out, 2020–2021 unchanged no-COVID counterfactual; separate preserved 2022 initialization then 2023–2026 available outcomes. Prior exposure to recent reference data must be disclosed; do not claim truly blind prospective evaluation. No full-year 2026 actuals on Dec 1.
4. Production deployment only after release checks; keep repo main/deployment consistent and verify preserved domain live. Project default framework still nextjs, deployments explicitly override framework null/build/install/output. Recheck/adjust those build settings if merging main.
5. Update worklog and this handoff. User deliverables belong in parent outputs, not work. No database deletion has occurred, and continuation forbids repeated reset.

## Local runtime and commands
Node executable: C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1130-87-0_26.1130.87.0_x64__3k8sg7r9htsxt/dependencies/node/bin/node.exe

Never bare node/npm on this machine: PATH's Node resolves to forbidden S:. Use the absolute C: Node path with --test sandbox/engine.test.mjs sandbox/stateful.test.mjs sandbox/worker.test.mjs, tools/benchmark.mjs, sandbox/reproduce.mjs, tools/build.mjs. No package install needed for current static version. Legacy engine and outputs preserved in engine-v1.mjs and archive-v0.1/.

## Usage tracking
Start 16:09:17Z. Explicit first exhaustion 16:23:47.259Z, starting at 77% remaining: partial window only. Resume observation 19:35:03Z after natural reset; idle gap excluded. Latest live reading during verification: 88% five-hour used, 45% weekly used; 2 reset credits still available and unused. No second exhaustion observed yet. Do not compute an average from one partial window, equate elapsed time with tokens, or promise automatic resumption.
