# Prediction and diagnosis

For a DC nameplate capacity C in kWp, plane-of-array irradiance G in W/m² and module temperature T in °C, the estimator uses:

```text
thermal multiplier = max(0, 1 + γ × (T − 25))
DC power (kW) = C × (G / 1000) × thermal multiplier
expected AC (kW) = min(inverter AC limit, DC power × (1 − system loss) × efficiency)
```

The default coefficient γ is −0.004/°C, system loss is 0.06 and inverter efficiency is 0.96. The AC rating defaults to the DC nameplate’s numeric value. CSVs may specify the actual AC limit. The explorer exposes irradiance, capacity, coefficient and temperature. Only a site-specific equipment review can establish suitable operating coefficients.

The original replay preserves stored hourly expectations. Fault injection constructs synthetic power from the physics model and the scenario. Cloudier weather scales the assumed irradiance and updates the baseline and generation together. Ambient temperature drives the illustrative module-temperature approximation. Wind and cloud cover are shown as context. Inference receives timestamps, duration, expected and observed AC, and available DC. The injected target label belongs to the generator and comparison UI.

## Screening and evidence

Normalized residual is 100 × (observed AC − expected AC) / expected AC. The daylight floor is the larger of 0.1 kW and 2% of DC capacity when supplied. Below the floor the residual is unavailable. Energy sums multiply interval-average kW by covered hours. An anomaly window needs at least two contiguous readings at or below −8% spanning at least 30 minutes. Gaps, ineligible samples and recovery above threshold break a run.

The features are latest eligible residual at the last reading, time-weighted residual over a fully covered trailing three hours, slope through daily mean residuals for seven consecutive reporting days, and the simultaneous AC/DC ratio when the DC denominator is large enough. Missing evidence stays unavailable. A one-day replay cannot establish recurrence or a seven-day trend.

Sustained deep interruption or low conversion suggests an inverter inspection. Broad loss suggests a soiling check. A localized deficit suggests investigating shade at that hour. The interface also returns alternative explanations. A single isolated threshold crossing remains inconclusive. Severity is categorical. Meter bias, curtailment, snow, outages and site geometry can confound these rules.

## Reproducible benchmark

Run `node scripts/evaluate.mjs` with Node 24. A seeded generator makes 60 healthy days of hourly daylight data for one 20 kWp synthetic instrument with a multiplicative bias and bounded noise. The first 36 days fit through-origin coefficients, the next 12 select the lowest validation MAE, and the last 12 provide a held-out evaluation. Three methods share the splits: physics, linear irradiance regression, and physics times a fitted scalar.

| Method | Validation MAE (kW) | Test MAE (kW) | Test RMSE (kW) | Test R² | Test nRMSE (% of nameplate) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Physics | 0.487 | 0.464 | 0.518 | 0.9821 | 2.59 |
| Irradiance regression | 0.174 | 0.173 | 0.202 | 0.9973 | 1.01 |
| Calibrated physics | 0.069 | 0.074 | 0.084 | 0.9995 | 0.42 |

These values come from the deterministic run. Its multiplicative generator favors scalar correction. Injecting labeled losses in the held-out days produced 39 true positives, 0 false positives, 12 misses and 93 true negatives at the interval level (precision 1.000, recall 0.765, F1 0.867). This experiment measures detection on controlled synthetic data. No independent field labels or field predictions have been evaluated. The fitted synthetic coefficient stays in the benchmark. Uploads use the physical baseline. Site-trained correction, LightGBM and Isolation Forest are research candidates pending suitable healthy observations and verified interventions.
