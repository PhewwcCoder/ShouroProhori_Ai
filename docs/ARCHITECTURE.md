# Architecture

The Vite build emits a static React/TypeScript site. React DOM renders the UI. React state and the URL hash coordinate navigation. Recharts, Motion and Lucide supply charts, transitions and icons. CSS tokens and scoped stylesheets define the interface. The twin uses SVG. Fonts and landing imagery ship with the app. Runtime analysis takes place in the browser, without backend endpoints, a database or external telemetry calls.

```mermaid
flowchart LR
  Fixtures[Campus fixtures] --> Derive[deriveCampus]
  Session[Session edits and assumptions] --> Derive
  Derive --> Diagnosis[Physics and residual analysis]
  Diagnosis --> Views[Twin, diagnostics, inventory and finance]
  Views --> Session
  Orders[Work order snapshots] --> Queue[Maintenance]
  Upload[Local CSV] --> Parser[Validate and group observations]
  Parser --> Diagnosis
  Parser --> Report[Separate dataset report]
```

| Source | Responsibility |
| --- | --- |
| `main.tsx`, `data.ts` | Hash routes, legacy links, campus context, fixture-derived types and formatting |
| `session.ts`, `Workspace.tsx` | Tab-lifetime selection per site, assumptions, per-inverter edits, work orders and page composition |
| `analysis.ts`, `telemetry.ts`, `evaluation.ts` | Physics and diagnosis, CSV import/export, isolated synthetic evaluation |
| `simulation.ts` | Construct derived inverter/site profiles and inspection estimates |
| `SolarMap.tsx`, `Diagnostics.tsx`, `Charts.tsx` | Selectable topology, injection/recovery controls and synchronized evidence |
| `Finance.tsx`, `WorkOrders.tsx` | Projection assumptions, deployment estimates, queues and order states |
| `Architecture.tsx`, `CsvAnalyzer.tsx` | Formula explorer and validation results, local file reports |
| `public/`, `src/fixtures/`, `scripts/` | Licensed assets, fictional datasets, independent checks and reproducible benchmark |

All component filenames in the table live in `src/`. Asset IDs are unique across the two fixtures. The selected campus resolves asset deep links. An edit produces derived arrays without mutating the fixture. An issued work order retains the scope captured when created. Changing its workflow state does not insert telemetry or trigger recovery.

Dataset results are maintained separately in tab memory until cleared or reloaded. Uploaded asset IDs are grouped within their plant. The simulator never writes to the user’s input file. Reloading the static site restores the replay.
