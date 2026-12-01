# Continuation requirements — 2026-12-01

Preserve the existing Lyniq repository, Vercel project/domain, Neon resources and work. No repeated reset or deletion. No paid provisioning or upgrades.

## Execution and persistence
- One simulation environment; initially 10,000 households.
- Run creates a fresh trajectory; pause completes the in-flight monthly step then checkpoints; resume continues exactly from that state; stop retains a final checkpoint and marks the run stopped. Resuming a stopped run is an explicit continuation, not a fresh random initialization.
- Adjustable playback speed and simulation duration. Speed changes wall-clock scheduling, not model equations.
- Persistent versioned checkpoints: agent balances/state, next simulated month, RNG state, parameters, engine/data versions and results. Preserve findings and original errors.
- Use existing Neon resources. Browser workers do not continue after the tab/browser closes; a database does not provide compute. No promise of always-on background execution. Checkpoint safely within measured and verified free-service limits.
- Benchmark 10,000 households before scaling: elapsed time, steps/second, measurable process memory, checkpoint size and save/restore overhead. Stress accounting and exact recovery.

## Evaluation protocol
1. Calibrate on 2011–2016 only. Record data vintages and release-date cutoff.
2. Freeze code, parameters, initial state, random seeds and data manifest before opening/scoring 2017–2019 holdout outcomes.
3. Continue that frozen trajectory through 2021 without COVID or hindsight shocks. Label 2020–2021 no-COVID counterfactual; record errors without retrofitting.
4. Preserve run 1 unchanged. Reinitialize against 2022 observations as a separate versioned run in the same environment; record available information cutoff.
5. Freeze again before scoring 2023–2026. Do not use holdout outcomes for tuning. Score only published periods available as of the evaluation cutoff; never invent full-year 2026 actuals on 1 December 2026.
6. Report period coverage, units, revisions, MAE/RMSE, baseline comparisons and uncertainty. Nominal/real GDP and fiscal/calendar-year data must not be mixed.

The v0.1 model is explicitly uncalibrated. Its seven test groups verify implementation only. Previously inspected 2024–2026 source values mean a genuinely blind prospective exercise cannot be claimed by this agent; use an independently locked evaluation script/data partition and disclose prior exposure. Retrospective vintage calibration is not real-time forecasting unless historical releases are recovered.

## Deferred features
Political transitions and project/policy continuity must be based on documented decisions, not speculative party behaviour. Evidence-checked natural-language policy input remains deferred.

## Phase order
1. Preserve v0.1; repair browser issues and establish production baseline.
2. Stateful 10,000-household engine; explicit controls; checkpoint/recovery tests and benchmarks.
3. Existing-Neon persistence with verified bounded execution and access controls; no public unrestricted write endpoint.
4. Acquire consistent dated historical data; freeze calibration/evaluation artifacts; execute and report holdout tests only when calibration and data are adequate.
