# Status update � 2 December 2026
A separate revised-data diagnostic now exists in project-notes/history and sandbox/history-results.json. It covers 2011�2021 consistently using the World Bank national GDP series, 2026-11-11 vintage, cross-checked with Finance Review 2025 for overlapping years. It fits GDP on 2011�2016 only and scores the unchanged trajectory afterwards. Original-vintage gaps below remain unresolved; this is not a claim that those gates have passed. No household behaviour has been calibrated.

# Historical calibration data gate — 2 December 2026

Status: NOT calibrated, NOT evaluated. No parameter fit, frozen historical trajectory or national conclusion is claimed.

## Verified source
Ministry of Finance, Review of the Economy 2017, with CSO tables:
https://www.finance.gov.tt/wp-content/uploads/2017/10/Review-of-the-Economy-2017-for-web.pdf

Downloaded official PDF: 105 pages; SHA-256 326a4fcdda243e6fabc6b39ace1ecc6e53a4b2bb54509fd0adc76e482dfb86c1. Pages 77 and 87 extracted and visually checked against rendered pages. The URL indicates October 2017; an exact publication date has not yet been established, so this is not a verified release-date cutoff. Intermediate source/renderings are retained locally in ignored work/data-sources.

## Coverage and comparability
- Page 77, Appendix 1: GDP at purchaser prices, constant 2012 prices, TT$ millions. Revised annual observations: 2012 164744.9; 2013 166360.8; 2014 165941.3; 2015 168458.9; 2016 158423.7. The table has no 2011 observation. Do not splice an old-base series onto it without a documented bridge.
- Page 87, Appendix 11: unemployment rate 2011 5.0%, 2012 4.9%, 2013 3.7%, 2014 3.3%, 2015 3.4%, 2016 4.0%. The 2011 labour estimates cover April–December only, and 2015–2016 are provisional. Do not treat 2011 as a complete calendar-year observation.
- These tables contain 2017 provisional information as well. It was visible while checking headers/footnotes; exclude it from training and disclose prior exposure. Do not claim a genuinely blind prospective evaluation.
- Model GDP is synthetic nominal expenditure output. Its real-output series and its one-worker-per-household unemployment measure require an explicit observation/scaling model before comparison with national accounts and CSSP labour statistics. Accounting balance alone does not establish economic validity.

## Gate before calibration
1. Recover consistent 2011 coverage or explicitly resolve the missing period, without inventing observations or silently changing the requested training interval.
2. Record exact series definitions, units, release dates, revision flags and data-vintage cutoff. Identify which targets are full-year or partial-year.
3. Build separate training/holdout files and a reproducible measurement mapping. Fit only 2011–2016, preserve fit errors, and lock code/parameters/seeds/initial state/manifests before scoring.
4. Score 2017–2019 with MAE/RMSE and naive baselines; continue the same frozen run through 2021 as a no-COVID counterfactual. Do not inject observed future shocks.
5. Preserve that run; initialize 2022 separately with its own information cutoff, then score only available 2023–2026 observations. No fabricated full-year 2026 actuals.

None of these missing-data or model-definition issues is resolved by the 17 passing implementation tests. Current public findings remain explicitly synthetic.
