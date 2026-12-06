# Testing

| Check | Coverage |
| --- | --- |
| `npm run build` | Strict TypeScript and Vite production bundling |
| `npm run check:fixtures` | Stored hourly/inverter/site totals, deviations, recovery, cost and payback |
| `npm test` | Runs fixture, analysis and simulation suites. Analysis checks clipping, invalid capacity, nighttime residual suppression, temporal persistence, missing periods, CSV parsing, duplicates, invalid dates and spreadsheet-safe export |
| `node scripts/check-simulation.mjs` | Both site replays, all four injected types, one-interval and zero-severity cases, cloud response, original/projected diagnosis, recovery/reset, isolation across assets, ranked costs and zero-value payback |
| `node scripts/evaluate.mjs` | Repeatable chronological fit, model comparison and synthetic detection counts |
| Desktop browser interaction | Hash links, changing sites/asset focus, twin controls, scenario injection/recovery, finance, uploaded data and work-order actions |

The production build and all suites under `npm test` passed on 6 December 2026. The seeded evaluation ran and its results are recorded in [the AI pipeline](AI_PIPELINE.md). At 1440 × 960 CSS pixels Chrome rendered all seven workspace routes without horizontal overflow or page exceptions. The walkthrough exercised keyboard asset selection, the inventory drawer, weather/site changes, all four fault inputs, recovery and both resets, work-order creation and status filtering, CSV sample download, upload, report export and malformed-file feedback. Automated axe WCAG 2 A/AA scans of the settled landing and all seven workspace routes reported zero violations. Desktop finance checks exercised site/asset scope, zero tariff with negative net, horizon, service cost, annual table, customer presets and no-payback output. Mobile testing was deferred for this upgrade.

For regression checks, start with a healthy inverter. Apply each fault type with sustained and single-interval settings, compare the label with the measured hypothesis, and scrub across the affected hours. Inspect the SVG state, charts, inventory, queue and financial totals. Apply a partial recovery, then reset recovery and injection independently. Navigate between both sites and use direct asset links. Check keyboard focus, reduced motion, chart data tables and dialog dismissal.

For CSV changes, test valid offset timestamps, missing required headers, malformed numbers, duplicate records, daylight floor, cadence gaps, overlapping intervals and formula-like asset IDs. Confirm exported rows retain timestamps and guarded text. Test concurrent file choices and clearing a previous report. Keep field validation and any future pilot results separate from synthetic check results. No dedicated lint command is configured.
