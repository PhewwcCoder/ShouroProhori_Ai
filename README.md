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

These screenshots follow the fictional Delta Campus replay for **5 December 2026, 06:00–18:00 Bangladesh time (UTC+6)**. Each chart sample covers one hour.

**1. Locate the shortfall on the roof.** Select an inverter zone in the command center and move the replay hour. The inspector connects that zone to its expected and simulated AC output for the selected interval.

![Selectable rooftop arrays and the inverter inspector in the solar digital twin](docs/screenshots/rooftop.png)

**2. Read the evidence.** In Diagnostics, compare the hourly generation curves with the residual bars. A negative residual means the inverter delivered less than expected. The duration and shape of the deficit help an operator choose what to inspect.

![Hourly AC generation beside the normalized residual chart in Diagnostics](docs/screenshots/diagnostics.png)

**3. Estimate what maintenance could recover.** Recovery & savings plots original, projected and healthy generation together. The annual view repeats the example day 365 times. The gap between the original and projected curves represents the assumed energy gain.

![Annual recovery chart comparing original, projected and healthy generation](docs/screenshots/recovery.png)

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

## How the system estimates healthy output

The browser first estimates the DC power available from the panels, then applies system losses, inverter efficiency and the inverter's AC limit.

$$
P_{\mathrm{DC}} = C\,\frac{G}{1000}\,\max\!\left(0, 1 + \gamma(T_m-25)\right)
$$

$$
P_{\mathrm{expected}} = \min\!\left(P_{\mathrm{limit}},\; P_{\mathrm{DC}}(1-L)\eta\right)
$$

Here $C$ is installed capacity in kWp, $G$ is sunlight on the panel plane in W/m², and $T_m$ is module temperature in °C. The reference conditions are 1000 W/m² and 25 °C. The default temperature coefficient $\gamma$ is −0.004 per °C, system loss $L$ is 6%, and inverter efficiency $\eta$ is 96%. Both power outputs and the inverter limit are in kW.

**Worked example.** A 20 kWp array at 800 W/m² and 45 °C has a thermal multiplier of 0.92. That gives 14.72 kW DC and **13.28 kW expected AC** with a 20 kW inverter limit. If the inverter averages 11.00 kW over one hour, the shortfall is **2.28 kWh**. Its normalized residual, $100(P_{\mathrm{observed}}-P_{\mathrm{expected}})/P_{\mathrm{expected}}$, is **−17.2%**. The browser screens eligible daylight intervals and flags a window when at least two consecutive readings at or below −8% cover at least 30 minutes. The original hourly replay uses its stored expectations. [Physics and screening details](docs/AI_PIPELINE.md)

## How the proposed AI architecture would work

The solid path shows the browser workflow for locally supplied observations. The dashed branches show two research candidates. **LightGBM** would learn systematic baseline errors from verified healthy operation. **Isolation Forest** would flag unusual residual patterns for review. Both need chronological testing on held-out field data.

```mermaid
flowchart TD
    W["Irradiance, module temperature and equipment ratings"] --> P["Physics-based expected AC power"]
    P --> R["Compare expected and observed AC by interval"]
    M["Timestamped inverter measurements"] --> R
    P -.-> L["Proposed LightGBM correction"]
    L -.-> R
    R --> S["Screen sustained daylight deficits"]
    R -.-> I["Proposed Isolation Forest anomaly score"]
    I -.-> H["Inspection hypothesis and supporting evidence"]
    S --> H
    H --> A["Operator reviews the suggested inspection"]
```

The detector receives measurements and interval timing. In the fault lab, the selected fault label stays with the simulator. A persistent loss near midday can suggest a shade inspection, while poor AC/DC conversion can suggest checking the inverter. On the demo portfolio, the maintenance view ranks inspections using estimated recoverable kWh and their financial value. A technician would need site evidence and follow-up readings to confirm the cause and recovery.

## Phase 1 boundary


The original project records a competition restriction on backend and AI implementation before **11 December 2026 at 12:00 PM Bangladesh time**. Its Phase 1 presentation used precomputed examples. This local product-development version includes executable analytics and synthetic experiments. Treat competition submission eligibility as a separate decision.

## Engineering guide

Start with the [documentation index](docs/INDEX.md) or [agent instructions](AGENTS.md). The [current state](docs/CURRENT_STATE.md) distinguishes working capabilities, simulated inputs and field-data dependencies. Methods and measured results are in the [AI pipeline](docs/AI_PIPELINE.md). Reproduction commands and test coverage are in [development](docs/DEVELOPMENT.md) and [testing](docs/TESTING.md).

## Tools, libraries and attribution

OpenAI Codex assisted with design, source code, fixtures, documentation and QA. OpenAI ImageGen generated the original daylight solar field image, converted to WebP using Pillow. The sun-and-shield mark was authored for this project. Verified installed design and engineering guidance is listed in the [skills inventory](docs/SKILLS.md).

The app uses React, React DOM, Vite, TypeScript, Tailwind CSS, Recharts, Motion and Lucide. Fontsource bundles Manrope and IBM Plex Mono under the SIL Open Font License. Dependency versions are recorded in the lockfile. Original project code uses the [MIT License](LICENSE). Dependency licenses remain applicable and the build emits `dist/third-party-licenses.md`.

## Local pitch film

The [video workspace](video/README.md) contains the English-subtitled pitch, editable Remotion composition and timed transcript. It uses screenshots from the original fixture-only frontend. OpenAI Codex assisted with production, the opening image was made with OpenAI ImageGen, and Kokoro generated the English narration locally. The score was synthesized for this film. Production tools, asset origins and projection assumptions are recorded in the [film disclosure](video/docs/asset-sources.md).
