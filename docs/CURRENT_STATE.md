# Current state · 6 December 2026

| Status | Capabilities |
| --- | --- |
| Implemented | Interactive rooftop and replay hour, weather-aware generation, measured residuals and persistence rules, four-feature evidence, fault injection, recovery, per-site/asset projections, prioritized maintenance, order creation/state changes, deployment estimates, offline local CSV analyzer and downloadable reports |
| Evaluated in a controlled generator | Chronological physics, irradiance and calibrated-physics comparison; interval-level synthetic detection metrics |
| Simulated | Both installations and all displayed plant telemetry, fault severity, optional DC input, environmental overlays, maintenance recovery and annual impact |
| Demonstration limits | Browser-session orders and assumptions; one inverter-level daily replay per asset; fixed rooftop geometry; estimated service costs and emission factors; flat annualization |
| Awaiting external data | Field accuracy and diagnostic validity, real equipment configuration, healthy site training history and verified before/after service records |
| Planned research | Site-calibrated prediction, data-driven anomaly method comparison and out-of-site evaluation |
| Deferred verification | Mobile testing for this upgrade. Current desktop coverage is in [testing](TESTING.md). |

There is no production sensor stream, multi-user service, persisted maintenance ledger or verified commercial deployment. An operator can mark an order resolved; physical verification requires real follow-up observations. Data upload is local and its reports are independent of the synthetic twin. Known engineering constraints include tab-memory lifetimes, a bounded synchronous CSV parser and a four-zone drawing. No confirmed desktop regression remains from the documented checks.
