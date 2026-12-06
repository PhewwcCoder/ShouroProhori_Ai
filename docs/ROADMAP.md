# Roadmap and acceptance criteria

| Priority | Work | Acceptance |
| --- | --- | --- |
| P0 · implemented demo | Trace a measured deficit from a selected inverter through injection, diagnosis, work order and modeled recovery | The four supported shapes pass measurement-only analysis checks; state and totals agree across routes; resets recover the previous inputs |
| P0 · implemented demo | Analyze new files and show the actual evaluation basis | The documented schema accepts a new local file, returns interval results, rejects invalid inputs, and exports a sanitized report; chronological synthetic results reproduce |
| P0 · field blocker | Validate on independent field data | Obtain authorized, aligned daylight measurements, nameplate/AC ratings and reviewed healthy intervals. Reserve later dates; publish error vs physical baseline with coverage and preprocessing details |
| P1 · operations | Verify completed maintenance | Pair service timestamps with before/after measurements and comparable weather. Keep operator status and independently observed improvement distinct |
| P1 · deployment economics | Improve multi-season projections | Use sufficiently complete site history, verified tariffs/export terms, service costs and a sourced applicable emission factor; compare outcomes with current constant-day assumptions |
| P1 · deferred QA | Check small-screen and touch use when requested | Complete selection, injection, recovery, upload and work-order paths at the chosen touch viewports with accessible controls |
| P2 · layout scale | Add variable site topology if actual layouts justify it | Validate surveyed roof and asset relationships, irregular zone counts and laptop performance without changing inverter-level inference |

LightGBM and Isolation Forest remain candidates. Compare additional methods with the smaller baselines on held-out sites and later dates before adopting a model.
