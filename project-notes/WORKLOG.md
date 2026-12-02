# T&T Economic Sandbox worklog

## Session 2026-12-01
- Work began at approximately 12:09 America/Port_of_Spain (16:09 UTC); first clock tool observation 12:10:21 local. Do not infer a more precise start.
- User-reported prior reading: 80% five-hour allowance remaining at 12:06; reset expected 15:06. This is reported context, not a measured quota event.
- Live opening reading: 23% used / 77% remaining five-hour; 19% used / 81% remaining weekly. Five-hour resetsAt 1796153332; weekly resetsAt 1796683701. Two reset credits available; none invoked.
- No usage-limit exhaustion event observed. No average active time per exhausted window can yet be computed. Need at least two comparable, explicitly exhausted windows, with session activity spans; exclude idle time. No automatic resumption promised.
- Recovered conversation 6b0eeb1b-2cbc-83e9-a7a7-58eafb7abbdc. User corrected the domain to lyniq.net and identified Lost-Genius/lyniq.net.
- Source base: f966c413cb4e60a1b0b0805d95c74b36ca7251bb. Working branch codex/tt-economic-sandbox. Legacy file inventory recorded before edits.
- Vercel verified project prj_PbiBXmuRvDqOe1BQEJ0afSOp1yYI (lyniq-net), team_C0f1JUSJzpMjtfJ0daUy7iBD. Verified domains lyniq.net (308 redirect to www.lyniq.net), www.lyniq.net, lyniq-net.vercel.app. Preserve all domain associations.
- Neon inventory: broad-hat-04224029 (lyniq), production br-polished-boat-axqx2dre; archived backup br-crimson-brook-axmdnkw6. Schemas public (community tables), newsroom, neon_auth, verify_research_a9faa076ea4380a7. Separate sweet-rain-17944434 (LYNIQ-TEST-ISOLATED), branch br-solitary-voice-ayduvani, newsroom schema. No database deletion executed. Vercel DATABASE_URL is sensitive and not decryptable via listing; exact runtime database linkage remains unverified.
- Supabase ouqloazicfuohbutbdxo is inactive with no verified site association; preserve.
- Architecture: dependency-free static frontend with ES module worker; deterministic client-side simulation; no database required. Avoid old migrations/postinstall scripts. Domain and hosting project preserved.
- C: used exclusively. PATH resolves Node to S:, so never invoke bare node/npm; use bundled C: Node executable explicitly. No S: filesystem contents accessed. No executable installed.

## Cleanup status
Live resources removed: none at initial checkpoint. Local replacement changes remain recoverable from Git base. Do not run database DROP/TRUNCATE without verified site-only scope and the explicit target confirmation required by the Neon tool contract.

## Explicit usage-limit event and continuation
- Session start recovered from local session filename: 2026-12-01T12:09:17-04:00 (16:09:17Z). First exhausted-limit response timestamp: 2026-12-01T16:23:47.259Z = 12:23:47.259 local. Approximate observed working span: 14m30s, starting with only 77% five-hour allowance remaining; this is not a complete comparable window or a token-rate estimate.
- User resumed; clock observation 2026-12-01T19:35:03Z = 15:35:03 local. Exclude the intervening inactive period. Live reading: 8% five-hour used, 33% weekly used; two reset credits still available. No reset credit used.
- Added expanded requirements from Resume economic simulation project (01a23319-e2fb-7aa0-9393-a4eddc261b21); preserve current work and do not repeat cleanup. See REQUIREMENTS.md.
- v0.1 browser verification: signed-in Brave accessed protected preview normally; no share URL created. First-run export enablement fixed at 79af7bd. Baseline/energy shock and paired-seed output verified. Mobile check found horizontal overflow; fix applied before next deployment.

## v0.2 implementation checkpoint
- Added 10,000 households, 500 firms, stateful monthly stepping, versioned complete RNG/agent checkpoints, bounded last-month journals, local browser persistence and portable checkpoint import/export. Worker pause/stop/resume/restore tested against uninterrupted exact state.
- Fourteen implementation tests passed: seven preserved v0.1 tests, six v0.2 engine/accounting/recovery tests, one worker lifecycle test. This does not validate historical economic behavior.
- Local benchmark at 19:44:22.947Z: 120 months in 987.3841 ms (121.53 steps/s), sampled process RSS 100,909,056 bytes, checkpoint 1,376,133 bytes, serialization 20.74 ms, local write 6.84 ms, local restore 49.14 ms. No cloud timing measured; browser performance differs.
- Preserved original v0.1 findings and CSVs under archive-v0.1 before reproducing v0.2 results. Current model still produces implausibly high unemployment; no national conclusions published.
- Live allowance observation during continuation: 60% five-hour used and 41% weekly used; both reset credits remain available. No second exhaustion observed at this checkpoint.
- Neon organization plan verified free. Existing runtime DATABASE_URL mapping remains unverified; no cloud write endpoint deployed and no database resources altered. No paid provisioning or upgrade.

## Export verification and production release
- User identified download destination C:/Users/mahar/Desktop/ai/Trinidad Econ Simulation. Read-only verification found three CSVs and tt-sandbox-checkpoint.json. v0.2 checkpoint is month 120 with 10,000 households, run ee414183-8ebd-4e9f-9335-ba6d847a2e9d. Exact state matches an uninterrupted execution; tt-sandbox-2026 (2).csv exactly matches checkpoint rows. Earlier download event timeout was not evidence of export failure. Existing files preserved.
- Production release dpl_BBh6T54wZudMg4JdMcrbk9EDp95D, commit 2151f66, READY with www.lyniq.net, lyniq.net and lyniq-net.vercel.app aliases. Preview-to-production promotion returned 422; corrected by creating production redeploy from tested preview. Browser verified live domain and 120-month completion without console errors.
- New activity observation 2026-12-02T00:40:07Z (1 December 20:40:07 local). Five-hour 5% used, weekly 48%; both reset credits unused. Natural reset occurred between observations. Do not count the inactive gap as active work or infer another exhaustion without an explicit event.
- Vercel dashboard verified Hobby active. Added only economic_sandbox schema to existing isolated test database for cloud development; no legacy resources removed. New server contracts tests passed; full checks pending before next release.

## Guided release — 2 December 2026
- Activity resumed 14:33:19Z / 10:33:19 local, live allowance 5% five-hour used / 1% weekly. Latest observation near 14:43Z: 48% / 7%. Two reset credits remain unused. These are shared account readings; elapsed time is not token usage. No second explicit exhaustion event or comparable-window average.
- Corrected restore UI stale results and current checkpoint reference for private findings. 17 implementation tests and eight-file static build passed. Browser mobile flow/pause/resume verified; popup and final preview smoke test passed.
- Release 77916b7 pushed to project branch and main without force. Production dpl_2m3d6ymQu49Hc1x5zMp3jHaadUYZ READY, existing domain assignments preserved. Vercel project defaults aligned to static frontend + API. Live energy experiment and five-seed comparison verified; no console errors.
- Additive economic_sandbox schema installed in both existing Neon test and production databases. Owner-only API deployed. Preview rejected fake login and touched only isolated test rate-limit record. Successful owner sign-in/cloud round trip remains unverified; no credential bypass or reset.
- Official 2017 source GDP/labour pages extracted and visually checked. Coverage gaps documented in HISTORICAL-DATA-GATE.md. Historical calibration remains gated, with no real-world findings claimed.
- No domain, account, database or shared resource deleted. No paid resource or reset credit consumed.
- Work checkpoint/end observation: 2026-12-02T14:45:00Z (10:45:00 local). Observed resumed activity span 11m41s; not an exhausted window and not a token-rate estimate.

## Trinidad usability, taxation and historical comparison — 2 December 2026
- User confirmed footer name Sanjeev M. Added smaller footer and non-navigating placeholder; separated usage guide from assumptions with direct section scrolling; explained every slider, artificial accounts, exports and current results.
- v0.3 introduced allowance and marginal income-tax bands, separate ordinary/energy simplified profit-tax rates, illustrative TT-dollar scale. Official IRD references retained in app. Complete payroll, petroleum tax and wage-distribution realism are not claimed. v0.2 equations and outputs preserved; recovery test passed.
- Built a revised-data historical GDP diagnostic with six training years (2011–2016), nine candidates and training-only scale. Froze model/parameters then evaluated 2017–2019 and unchanged no-COVID 2020–2021. Candidate search was not retuned after evaluation; canonical newline hashing only was corrected for portability and reproduced identical results. Prior exposure to holdout data and revised vintage disclosed.
- Data is national T&T WDI real GDP, November 2026 vintage, cross-checked against Finance Review 2025 in overlapping years. Not Trinidad-only or original-vintage blind validation. Model 2017–2019 MAE 9,586.8m TT$ versus flat-2016 comparator 9,173.0m; failure reported openly.
- 21 tests passed, then four affected tax/history checks repeated after hash normalisation. Preview browser verified assumptions scroll, custom expansion, support scenario, results explanation, historical period selection and mobile width. No console errors.
- Preview commit 43893b0 READY. User resumed after an inactive gap; clock observed 21:52:12Z (17:52:12 local). Production dpl_3dpjzhwJikVXtgn5BRn7HGobjXH7 READY with preserved domains; live historical table/footer verified. Main fast-forwarded without force.
- Earlier allowance observation 79% five-hour / 12% weekly; resumed observation 7% / 17%, two reset credits still unused. No explicit second exhaustion observed. Exclude inactive gap and do not compute exhausted-window average.
- Cloud owner save/load, original-vintage validation, fuller model calibration, and separately initialised 2022/2023–2026 assessment remain unfinished.
- Final release follow-up: commit 7425ddc adds correct page titles and explicit legacy-run context. Production deployment dpl_LNYd12kqmbtaKMJfN3bVjqmPKpWW submitted after prior live verification. End/checkpoint clock observed 2026-12-02T21:55:13Z (17:55:13 local); do not count the earlier inactive gap as active work.
- Final deployment dpl_LNYd12kqmbtaKMJfN3bVjqmPKpWW READY with preserved aliases. Live browser verified corrected page title and v0.3 60-month completion, no console errors.
