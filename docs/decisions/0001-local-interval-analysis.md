# 0001 · Local interval analysis and isolated calibration

**Accepted 6 December 2026.** The existing project is a static React/Vite demonstration with original fixtures, no field training history and no backend. It needs executable analytics on new data and a way to demonstrate interventions without conflating simulated changes with uploaded observations.

**Decision.** Keep prediction, residual analysis, inference and projections as local functions. Reuse them for the synthetic generator and CSV reports. Own transient state in the React app. Keep the trained synthetic coefficient and benchmark labels inside the evaluation path. Derive hypotheses from measurements alone. Preserve the original fixture replay for comparison.

**Alternatives considered.** A prediction service would add deployment, privacy and synchronization boundaries before any need for centralized storage. Applying a synthetic coefficient to arbitrary installations would transfer a known generator bias without evidence. A full 3D engine would increase runtime weight for four flat, selectable zones.

**Consequences.** The same state can drive the SVG, charts and finances. Uniform file limits and interval validation keep local analysis bounded. The system cannot establish field accuracy, coordinate multi-user work or independently verify a completed repair. These require separate data, evaluation and persistence decisions.
