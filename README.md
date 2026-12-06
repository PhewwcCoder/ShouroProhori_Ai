# ShouroProhori AI

**Every watt matters.** ShouroProhori AI helps solar operators compare expected and observed AC generation, investigate an inverter-level shortfall, and estimate the return from maintenance. Built by **BracU_O(n!)** in the context of the Aethermind 2026 National Innovation Challenge in Industry and Enterprise Automation.

## Run locally

Use Node.js 22.12 or newer and npm. Node 24 was used for the current checks.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Run the regression checks, repeat the synthetic benchmark and preview the production build with:

```sh
npm test
npm run evaluate
npm run build
npm run preview
```

## Explore the demo

| Route | What to try |
| --- | --- |
| `#/` | Launch the demo from the solar field introduction. |
| `#/overview` | Inspect a rooftop inverter, scrub through the replay and compare cloudier weather with site conditions. |
| `#/assets` | Search by inverter or zone, filter health, open an asset drawer and follow the diagnostic link. |
| `#/diagnostics` | Choose an inverter, inject a synthetic deficit, inspect the detector's hypothesis, simulate recovery and reset. |
| `#/finance` | Compare original, projected and expected generation over a year. Change costs, tariff, export share, recovery assumptions or horizon. Explore a separate customer deployment preset. |
| `#/maintenance` | Create an inspection from a new finding, change its state and filter the queue. |
| `#/architecture` | Explore the AC formula and inspect chronological training, validation and held-out synthetic results. |
| `#/datasets` | Download a sample or analyze a local CSV, inspect interval evidence and export a diagnostic report. |

For a first walkthrough, choose **Delta Campus → DL-01**. Inject a three-hour inverter loss during daylight, move the twin's replay hour into the affected window and inspect the shaded electricity deficit and normalized residuals. Simulate a maintenance recovery and compare its energy gain, payback and avoided emissions in **Recovery & savings**. Resetting restores the previous synthetic input. Work orders have separate operator-managed states.

## Data and evidence

Delta and Riverside are fictional campuses. The default replay covers 06:00–18:00 on 5 December 2026 in Bangladesh time. The loss on the Delta fixture is 72 kWh from 480 kWh expected. At the default five-sixths recovery and 10 BDT/kWh, the model estimates 600 BDT/day of avoidable purchased electricity against a one-time cost of 3,600 BDT. Riverside's 18 kWh deficit gives a 150 BDT/day estimate against 1,200 BDT. Both depend on the selected assumptions.

The browser computes physical AC forecasts, screens sustained residuals and generates inspection hypotheses from measurements. An isolated evaluation compares physics with two regressions on 60 generated days. Its accuracy metrics apply to this synthetic benchmark. Uploaded observations use the physics baseline, remain local to the tab and are separate from demonstrations. BRAC University is a possible use case; no university equipment, formal partnership or verified customer savings are represented. Energy recovery supports SDG target 7.3 on energy efficiency.

## Phase 1 boundary

The original project records a competition restriction on backend and AI implementation before **11 December 2026 at 12:00 PM Bangladesh time**. Its Phase 1 presentation used precomputed examples. This local product-development version includes executable analytics and synthetic experiments. Treat competition submission eligibility as a separate decision.

## Engineering guide

Start with the [documentation index](docs/INDEX.md) or [agent instructions](AGENTS.md). The [current state](docs/CURRENT_STATE.md) distinguishes working capabilities, simulated inputs and field-data dependencies. Methods and measured results are in the [AI pipeline](docs/AI_PIPELINE.md). Reproduction commands and test coverage are in [development](docs/DEVELOPMENT.md) and [testing](docs/TESTING.md).

## Tools, libraries and attribution

OpenAI Codex assisted with design, source code, fixtures, documentation and QA. OpenAI ImageGen generated the original daylight solar field image, converted to WebP using Pillow. The sun-and-shield mark was authored for this project. Verified installed design and engineering guidance is listed in the [skills inventory](docs/SKILLS.md).

The app uses React, React DOM, Vite, TypeScript, Tailwind CSS, Recharts, Motion and Lucide. Fontsource bundles Manrope and IBM Plex Mono under the SIL Open Font License. Dependency versions are recorded in the lockfile. Original project code uses the [MIT License](LICENSE). Dependency licenses remain applicable and the build emits `dist/third-party-licenses.md`.

## Local pitch film

The [video workspace](video/README.md) contains the English-subtitled pitch, editable Remotion composition and timed transcript. It uses screenshots from the original fixture-only frontend. OpenAI Codex assisted with production, the opening image was made with OpenAI ImageGen, and Kokoro generated the English narration locally. The score was synthesized for this film. Production tools, asset origins and projection assumptions are recorded in the [film disclosure](video/docs/asset-sources.md).
