# ShouroProhori AI

**Every watt matters.** A frontend-only solar asset intelligence prototype by **BracU_O(n!)**, built for the Aethermind 2026 National Innovation Challenge in Industry and Enterprise Automation. The proposed product supports SDG target 7.3 on energy efficiency.

Campus facilities teams, industrial operators and solar service providers can follow an example generation shortfall from the portfolio level to an individual inverter, inspect its suspected cause, and review the estimated maintenance payback.

## Run locally

Use Node.js 22.12 or newer and npm. From the repository root, run

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. To check the fixtures, produce the static site and serve the production output locally, run

```sh
npm run check:fixtures
npm run build
npm run preview
```

## Deploy

Import the repository into Vercel and choose the **Vite** preset. Use the repository root, `npm ci` for installation, `npm run build` for the build and **dist** for the output directory. The same directory can be served by a static web server at the origin root. Hash routes preserve deep links on refresh. Environment variables, functions, accounts and a data service are unnecessary.

## Explore the demo

| Route | What to try |
| --- | --- |
| `#/` | Launch the demo from the solar field introduction. |
| `#/overview` | Switch campus, select a zone on the Solar Asset Intelligence Map and follow its inspection link. |
| `#/assets` | Filter by status, search an inverter ID, open its drawer and inspect its pattern. |
| `#/diagnostics` | Compare healthy, dust, recurring shade and fault profiles. Each example includes its timeline, normalized residuals, evidence, suspected cause and inspection. |
| `#/finance` | Trace lost energy through the assumed tariff, recoverable value, service cost and simple payback. |
| `#/maintenance` | Change an illustrative work order state and filter the queue. Changes persist across navigation and reset on reload. |
| `#/architecture` | Read the proposed two-stage research workflow. |

For a walkthrough, choose Delta Campus, select **Review issue**, then **Open work order**. Choose **Savings** in the navigation for the payback breakdown. Its trip-log inspection has 30 kWh/day of assumed recovery, valued at 300 BDT/day, against an illustrative one-time cost of 1,800 BDT.

## Fixtures and assumptions

All figures, weather, equipment, model outputs, recommendations and work orders are illustrative. Both campuses and their inverter configurations are fictional. The site has no connection to BRAC University equipment or data. The solar field illustration depicts a fictional installation.

The reporting date is 5 December 2026 in Bangladesh time (UTC+6). Each chart sample is energy delivered over one hour, labeled by the start of that hour. Twelve daylight intervals cover 06:00–18:00, with zero generation assumed outside that window. Normalized residuals show the difference from expected output as a percentage of the expected value. They are stored to one decimal place.

| Daily scenario | Delta Campus | Riverside Campus |
| --- | ---: | ---: |
| Expected / actual generation | 480 / 408 kWh | 240 / 222 kWh |
| Shortfall | 72 kWh (15%) | 18 kWh (7.5%) |
| Gross loss at 10 BDT/kWh | 720 BDT | 180 BDT |
| Estimated recoverable energy | 60 kWh | 15 kWh |
| Avoided cost per day | 600 BDT | 150 BDT |
| One-time maintenance cost | 3,600 BDT | 1,200 BDT |
| Simple payback | 6 operating days | 8 operating days |

The assumed tariff is a demonstration input. Each recovered kWh offsets one purchased kWh. The fixed examples assume constant daily recovery, with tax, downtime and financing excluded. Priority follows preassigned recoverable daily value. The browser displays stored scenarios. The offline fixture check reconciles hourly energy, inverter totals, deviations, planned recovery, cost and payback.

The selected campus carries across the workspace. Asset-linked diagnostic views identify the source inverter. When a campus lacks a requested diagnostic scenario, the named Delta Campus reference case supplies that example.

## Proposed research architecture

1. **Estimate expected AC power.** A future study would align solar and weather observations, establish a physics-informed baseline, and evaluate LightGBM for expected AC power estimation.
2. **Interpret underperformance.** The proposed workflow would examine normalized residuals, use Isolation Forest to score unusual patterns, and compare temporal signatures for possible dust, shade or inverter interruptions. A financial assessment would translate recoverable energy into savings and service payback for human review.

The proposed research source is [Solar Power Generation Data by anikannal](https://www.kaggle.com/datasets/anikannal/solar-power-generation-data). The prototype uses original local JSON fixtures. The research dataset was neither downloaded nor processed.

## Phase 1 boundary

Competition restrictions prohibit backend and AI implementation before **11 December 2026 at 12:00 PM Bangladesh time**. This repository contains presentation components, local navigation and filters, in-memory work order states, and precomputed examples. It includes no ingestion pipeline, database, authentication service, external API integration, trained model, anomaly detector or maintenance decision engine.

## Structure and design

- `src/fixtures/portfolio.json` contains both fictional portfolios, their hourly profiles, the four diagnostic narratives and precomputed financial examples.
- `src/SolarMap.tsx` draws the interactive isometric SVG map. Select a zone by pointer, Enter or Space. Arrow keys move between zones. The zone readout uses stored asset data, including daily loss in BDT. The AC paths depict layout only.
- `src/Landing.tsx`, `src/Workspace.tsx` and `src/Charts.tsx` provide the public introduction, operator views, and accessible charts with equivalent hourly tables.
- `src/main.tsx` handles hash navigation and temporary UI state. `src/shared.tsx` holds shared layout and metric components.
- `src/tokens.css` defines the Solar Daylight palette of white surfaces, a pale blue canvas, navy text, sky-blue energy paths and solar orange accents. Green and red identify healthy and critical assets. Manrope carries interface text and IBM Plex Mono carries measurements.
- `public/` holds the project mark, the locally bundled hero image and font license notices. `scripts/check-fixtures.mjs` runs only as an offline consistency check.

## Tools, libraries and attribution

- OpenAI Codex assisted with design, source code, fixture authoring, documentation and QA. OpenAI ImageGen generated the daylight solar field image, which was converted to WebP using Pillow. The geometric sun-and-shield mark was authored for this project.
- Installed guidance used includes Hallmark, Karpathy Guidelines, Emil Design Engineering, Impeccable, Vercel React Best Practices and ImageGen. The separately requested Taste Skill was unavailable. Hallmark supplied the primary design direction, with restrained typography and visual hierarchy used in its place.
- The implementation uses React, React DOM, Vite, TypeScript, Tailwind CSS with its Vite plugin, Recharts, Motion for React and Lucide React. Native dialogs, selects and links handle the standard controls. Fontsource packages bundle Manrope and IBM Plex Mono locally under the SIL Open Font License. Exact dependency versions are recorded in `package-lock.json`. Prettier formatted the source files.
- Motion behavior follows the official [Motion accessibility guide](https://motion.dev/docs/react-accessibility). Reduced-motion settings suppress chart animation and movement. Browser QA used Chromium through Playwright, alongside the Hallmark render checks.
- Original project code is available under the [MIT License](LICENSE). Dependency licenses remain applicable. A production build emits `dist/third-party-licenses.md`.

## Verification

The production build and fixture reconciliation passed. Playwright exercised the seven public routes at 1440, 820 and 390 CSS pixels wide, including campus switching, asset search, drawer dismissal, all four diagnostic profiles, work order edits and direct links. The reviewed demo journeys requested only local static resources. Automated axe-core WCAG A/AA checks reported zero violations on the seven routes and the asset drawer in Chromium at 390 pixels. These checks cover the tested browser, fixtures and interactions.
