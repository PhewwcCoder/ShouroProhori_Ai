# Design system

The Solar Daylight identity combines the original sun-shield mark, solar field image, white instrument surfaces and blue/orange signals. Keep “Every watt matters.” on the landing page. In the command center, the isometric installation carries the most visual detail. Keep measurements close to the selected asset and use disclosures for advanced assumptions.

| Semantic token | Value | Role |
| --- | --- | --- |
| `--bg`, `--panel` | #f4f8fc, #ffffff | Canvas and panel |
| `--ink`, `--soft`, `--muted` | #142d43, #354f63, #526b7f | Text hierarchy |
| `--blue`, `--sky`, `--link` | #0369a1, #38bdf8, #075780 | Actions, flow, links |
| `--solar`, `--orange-ink` | #f97316, #a44708 | Deficit fill and readable annotation |
| `--critical`, `--healthy` | #dc2626, #15803d | Status accents with a text/icon counterpart |
| `--line`, `--blue-line` | #dce6ef, #a8cee2 | Dividers and instrument outlines |

Manrope Variable carries headings, controls and prose. IBM Plex Mono carries measurements. The base radius is 8 px, workspace groups commonly use an 18 px gap, and the main content gutter is `clamp(22px, 5.3vw, 80px)`. The source of truth for all palette values, typography and shared metrics is [tokens.css](../src/tokens.css). Scope additional CSS to its feature.

Use labeled native inputs, visible focus rings, the existing skip link and a heading for each panel. Supply tabular equivalents for chart series. Color indicates operating state alongside status text, icons or evidence. The twin offers a select control equivalent to direct spatial picking. Avoid inferred panel-level failures, unlabelled gauges, decorative motion, and fictional confidence scores.

The workspace reflows the sidebar, grids and inspector for narrower widths. Respect reduced-motion preferences and pause offscreen flow. Current release checks exercised desktop widths only. See [testing](TESTING.md).
