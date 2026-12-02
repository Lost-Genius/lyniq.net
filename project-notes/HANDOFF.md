# Latest handoff — 2 December 2026, 21:52 UTC

User requested smaller footer with Sanjeev M., placeholder project, separate usage guide and detailed assumptions with deep links, explained controls/results/exports, Trinidad tax bands and historical comparison.

## New release
- Commit 43893b0e923003f0596d85cfff233b6164a5502c pushed to branch and main (non-forced fast-forward).
- Preview dpl_8uZwDPuF73QzHqJCoViNmRKzaejr READY, https://lyniq-dzxucd88b-lyniq.vercel.app. Browser verified name/placeholder, assumptions link scrolling to baseline heading, custom auto-expansion, 60-month support scenario (+9.17% synthetic cumulative GDP), contextual results help, historical year selection, mobile 375/375 content/client width and no browser errors.
- Production deployment dpl_3dpjzhwJikVXtgn5BRn7HGobjXH7 READY; www.lyniq.net and preserved aliases verified. Live historical table/name/footer rendered without console errors.
- v0.3 uses resident allowance plus marginal income-tax bands, 30% domestic / 35% simplified energy profit rates. Monetary defaults scaled to illustrative TT-dollar magnitudes; fixed wage TT$8,500. This is still not a realistic wage distribution or complete petroleum/payroll tax system.
- v0.2 engine and findings/CSVs preserved. Legacy checkpoints dispatch to original equations; exact recovery tested. Old settings-only files cannot silently enter the new model.
- 21 tests passed including tax boundaries, legacy recovery, history partitioning/hashes and existing accounting/worker/cloud tests. After canonical text hashing change, four affected tax/history tests reran successfully. Build passed.

## Historical diagnostic executed
- Official World Bank WDI NY.GDP.MKTP.KN downloaded for 2011–2021; last updated 2026-11-11. Levels for 2013–2021 cross-checked against Finance Review 2025 revised GDP table. Source response, manifest, train/holdout split, candidate fits and frozen parameters committed under project-notes/history.
- Fits nine productivity/import-share combinations plus a training-only least-squares scale on 2011–2016 annual real GDP. Separate evaluation script verifies hashes and continues unchanged through 2021, with no observed future shocks or policies. GDP only; no household/employment calibration.
- 2017–2019 errors: -4.10%, -5.63%, -7.91%; MAE TT$9,586.8m versus constant-2016 comparator TT$9,173m. Model is worse on this metric. Published plainly, not hidden or retuned.
- This is revised-2026-vintage national T&T retrospective diagnostic, NOT Trinidad-only, original-vintage or genuinely blind validation. Original-vintage requirement remains unfinished. 2020–2021 explicitly no-COVID counterfactual, not pandemic prediction. 2022 reinitialisation / 2023–2026 scoring remains unfinished.
- Public history page shows recorded actual simulation results and year selections, not a new run on every click. Reproduce via tools/calibrate-history.mjs then tools/evaluate-history.mjs. Preserve frozen v1 if changing equations or data. Hashes canonicalise CRLF/LF for cross-platform stability.

## Remaining work
Verify production live; cloud successful owner save/load remains unverified (do not bypass credentials). Improve model structure and original-vintage historical validation; do not claim successful forecasting. Use existing resources only, no S: access, no paid provisioning or reset credit. Earlier infrastructure IDs and runtime below remain relevant.

--- Earlier infrastructure record (superseded release/model status) ---

# Existing project handoff — 2 December 2026

Preserve this checkout and all existing resources. No repeat cleanup, paid resources, upgrades or S: access.

## Verified release
- Repository Lost-Genius/lyniq.net, branch codex/tt-economic-sandbox. Main fast-forwarded without force to release 77916b73899e47d59bb4f19c528da66b82f35f52.
- Production READY: dpl_2m3d6ymQu49Hc1x5zMp3jHaadUYZ, https://lyniq-8wm83a32g-lyniq.vercel.app. Aliases www.lyniq.net, lyniq.net and lyniq-net.vercel.app preserved. Live custom domain verified in Brave.
- Existing Vercel project prj_PbiBXmuRvDqOe1BQEJ0afSOp1yYI / team_C0f1JUSJzpMjtfJ0daUy7iBD. Build defaults now framework null, node tools/build.mjs, pnpm install --frozen-lockfile --ignore-scripts, dist. Hobby verified earlier; no upgrade/provisioning.
- Guided Choose / Run / Explore interface, optional advanced controls, explanation popup and full methodology/formula page. 10,000 households / 500 firms, worker execution and exact RNG checkpoints retained.
- Mobile 390px viewport: content/client width 375/375, no overflow; override reset. Pause at month 17 then resume to 120 verified. Final preview baseline 60-month run and popup verified. Production energy scenario 60 months completed: -22.05% cumulative synthetic GDP vs baseline; five paired seeds mean -22.11%, range -22.15 to -22.04. No console errors. This is model sensitivity, not a confidence interval or national forecast.
- 17 tests passed (7 archived engine, 6 stateful engine, 1 worker lifecycle, 3 cloud contracts), build passed. Production release fixed stale results during restore and required findings to reference the current saved run/month. Historical validation remains unexecuted.
- Export verification completed earlier using existing user files in C:/Users/mahar/Desktop/ai/Trinidad Econ Simulation. v0.2 month-120 JSON exactly matched uninterrupted execution; CSV matched checkpoint rows. No export blocker remains.

## Cloud status and next verification
- Existing Neon free org org-fragrant-base-71314183. Additive economic_sandbox schema exists in production broad-hat-04224029 / br-polished-boat-axqx2dre / neondb and existing isolated test sweet-rain-17944434 / br-solitary-voice-ayduvani / lyniq_test.
- Legacy/public/newsroom/neon_auth/research schemas and archived branch br-crimson-brook-axmdnkw6 preserved. No database resource deleted. Unrelated inactive Supabase left untouched.
- Owner-only API is now deployed. Uses existing newsroom owner/admin credentials, HttpOnly session cookie, same-origin writes, immutable compressed/checksummed checkpoints and private evidence-linked notes. 100 MB app storage budget and rate limits; no cron/always-on compute.
- Preview rejected a nonexistent account; only test DB recorded that rate-limit request, proving preview mapping. Successful owner login/save/load/findings and production runtime DB mapping have NOT been verified. User must sign in privately with existing account; do not reset, retrieve, print or bypass credentials.
- After owner signs in: verify status database, save paused checkpoint, record actual cloud round-trip/server timing, refresh/list/load, resume exact state, save private finding attached to that checkpoint. Check limits fail safely. Do not claim cloud success until observed.

## Historical phase
See HISTORICAL-DATA-GATE.md and REQUIREMENTS.md. Official 2017 report pages 77/87 extracted and visually verified. Constant-2012 GDP table starts in 2012; 2011 labour observation is April–December. Exact vintage cutoff and measurement mapping unresolved. Do not silently alter training period or use revised/partial data as full-year original-vintage observations. No calibration or national inference published. Preserve original model errors/results; prior holdout exposure must be disclosed.

## Runtime and local files
Use absolute C: Node, never bare node/npm (PATH points to forbidden S:):
C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1130-87-0_26.1130.87.0_x64__3k8sg7r9htsxt/dependencies/node/bin/node.exe
Commands: --test sandbox/engine.test.mjs sandbox/stateful.test.mjs sandbox/worker.test.mjs server/contracts.test.mjs; tools/build.mjs; tools/benchmark.mjs. Dependencies postgres 3.4.9 and bcryptjs 2.4.3 locked; no install scripts. Source PDF/renderings in ignored work/data-sources. Do not commit downloaded intermediates accidentally.

## Usage
Activity resumed 2026-12-02T14:33:19Z (10:33:19 local). Readings: 5% five-hour / 1% weekly at resume; 48% / 7% near 14:43Z. Shared account values, not task token counts. Both reset credits still available and unused. No second explicit exhaustion observed; no average computed. Overnight inactive time excluded. End/checkpoint time in WORKLOG.md.
