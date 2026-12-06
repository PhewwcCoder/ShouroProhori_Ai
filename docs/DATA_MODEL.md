# Data model and assumptions

The demo organization contains sites with rooftop zones, each linked to an inverter and illustrative arrays. `src/fixtures/portfolio.json` contains four inverters per site. The replay date is 5 December 2026 in Bangladesh time (UTC+6). Each sample represents one hour beginning at its displayed time, from 06:00 through 17:00. A plotted one-hour kWh value equals the numerical average kW over that hour. Individual modules have no measured telemetry.

| Entity | Meaning |
| --- | --- |
| Campus / asset fixture | Site identifier, zone, inverter, synthetic hourly expected/actual energy, seed orders |
| Asset edit | Optional injected type/severity/start/duration, simulated recovery percentage and intervention cost |
| Derived asset | Observation profile, pre-intervention diagnosis, projected profile and projected diagnosis, scope and inspection value |
| Site settings | Weather scenario, purchase tariff, export credit, self-consumed share, default recovery, emission factor, projection horizon |
| Work order | Inverter, site, inspection, cause, priority, cost and recoverable kWh at creation, operator-selected status |
| Uploaded observation | Interval-average AC and environmental inputs, supplied directly by the user and analyzed independently |

An injection replaces the selected inverter’s replay with synthetic, weather-adjusted readings. Recovery attenuates the deficit at each interval; its percentage applies to the original shortfall, even after repeated simulations. Resetting recovery restores the injected or replayed profile. Resetting to replay removes the injection. Projected generation stays distinguishable from pre-intervention observations.

## Uploaded CSV

Required columns: `timestamp` (ISO 8601 with UTC offset), `asset_id`, `capacity_kwp`, `irradiance_w_m2`, `module_temp_c`, `actual_ac_kw`, and `interval_minutes` (integer 1–180). Optional columns: `plant_id`, `actual_dc_kw` and `inverter_limit_kw`. Each row aligns interval-average weather and generation. A group has consistent equipment ratings and sampling interval. Provide site IDs when inverter IDs repeat across sites. The analyzer exposes and downloads the schema example.

The parser checks encoding-size budget (2 MiB), row count (12,000), column names, numeric bounds, timestamps, duplicate/overlapping records and cadence. It sorts each group and counts missing intervals. Data and report values cover observed intervals only; daylight estimates and losses skip low-baseline intervals as documented in [the pipeline](AI_PIPELINE.md). Report text is escaped and guarded against spreadsheet formula interpretation.

## BDT projections

- Weighted value per kWh = purchase tariff × self-consumption share + export credit × remaining share.
- A sustained finding makes its inverter eligible for an inspection estimate. Daily recovered kWh = shortfall × estimated recovery share. An explicit recovery simulation overrides the site default for its inverter.
- Gross savings = daily recoverable kWh × days × weighted value. Net = gross − one-time cost. Payback in operating days = cost / positive daily savings. Zero savings has no finite payback. Improvement = recovered kWh / original generation when original generation is positive.
- Avoided kg CO₂ = recovered kWh × assumed displaced-grid kg CO₂/kWh. The default 0.5 is illustrative. Financial defaults are 10 BDT/kWh purchase, zero export credit, 100% on-site consumption, five-sixths recovery, and 365 operating days.
- The annual comparison accumulates original generation, projected restored generation and healthy expectation across 365 repetitions of the reference day. The monthly view divides that duration into 12 equal display periods. This omits seasonality, export constraints, tax, financing and downtime.
- The CSV report uses a per-kWh value to estimate gross loss over the uploaded intervals. It does not merge customer measurements with the demo portfolio. The deployment planner has separate, editable illustrative customer profiles.

At default inputs Delta has 72 kWh/day lost, 60 kWh/day potentially recoverable and 600 BDT/day avoided cost against 3,600 BDT intervention cost. Riverside has 18 kWh/day lost and 150 BDT/day avoided cost against 1,200 BDT. Neither is a measured saving.
