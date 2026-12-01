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
