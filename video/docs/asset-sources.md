# Asset and AI-tool disclosure

| Material in the film | Origin and treatment |
| --- | --- |
| Solar field at the opening and on the landing screen | Existing project asset `public/solar-field.webp`, attributed by the project README to OpenAI ImageGen. Cropped for the film. Both appearances carry an on-screen AI image disclosure. Its photographic thumbnail also carries a disclosure. |
| Brand mark | Original project sun-and-shield SVG, copied from `public/mark.svg`. |
| Product imagery | Genuine local captures of the original static frontend at Git revision `83ed97d`. Chrome displayed the supplied fictional Delta Campus fixtures. The capture script selected DL-02 through an actual pointer event, followed its diagnostic link and opened the evidence disclosure. The film edits between those captured states. |
| Figures and curves | The generation chart uses all twelve Delta hourly fixture pairs. The fixed finance and impact graphics use the assumptions below. The ML signal diagrams are explanatory sketches marked schematic. |
| Isometric buildings, equation, paths and diagrams | Original film illustrations drawn programmatically. The campus, mill and homes are generic use cases. |
| Typography | Manrope and IBM Plex Mono from the site's local Fontsource packages. SIL OFL notices accompany the copies in `public/brand/licenses/`. The two-pass English caption finish and thumbnails use installed Windows Segoe UI. |
| English narration | Generated locally with Kokoro 82M v1.0, the packaged af_heart voice, kokoro-onnx, ONNX Runtime and the English phonemizer. Models remain outside the project. [Model card](https://huggingface.co/hexgrad/Kokoro-82M) · [ONNX implementation](https://github.com/thewh1teagle/kokoro-onnx) |
| Score and cues | Original synthesized chord progression, arpeggios and two-note transition accents. The arrangement in `scripts/sound.py` uses NumPy, SciPy and SoundFile. |
| Production | OpenAI Codex assisted with the script, motion graphics, code, sound arrangement, subtitle timing and QA. React, TypeScript, Zod, Remotion, Chrome, FFmpeg, libass and Pillow were used for production. Remotion dependencies are pinned in the video workspace. [Renderer reference](https://www.remotion.dev/docs/renderer/render-media) |
| Direction references | The supplied storyboard and visual examples informed the sequence, palette and use cases. Unverified reference photographs and recordings were omitted from the export. |

## Evidence and assumptions

- **Identity and scope** — the original README identifies BracU_O(n!) and describes precomputed Phase 1 examples. Its use of “illustrative model output” refers to stored data. The working tree later gained executable experiments. The film uses the original screens.
- **Generation and finance** — `src/fixtures/portfolio.json` and `scripts/check-fixtures.mjs` establish 480 expected, 408 delivered, and 72 missing kWh on 5 December 2026 (06:00–18:00, UTC+6). At 10 BDT/kWh, gross loss is 720 BDT. Recovering 60 kWh/day at full on-site use yields 600 BDT/day. A 3,600 BDT service cost gives six operating days of simple payback.
- **Power** — `docs/AI_PIPELINE.md` and `src/analysis.ts` document the physical baseline. The demonstration point uses a positive thermal multiplier of 0.92, 6% system loss, 96% inverter efficiency and a 20 kW AC ceiling.
- **Annual example** — 365 identical operating days produce 148.92 MWh original, 170.82 MWh projected and 175.20 MWh healthy. The difference is 21.90 MWh, a 14.7% increase over original generation. Gross avoided cost is 219,000 BDT before service cost. At an illustrative 0.5 kg CO₂/kWh, avoided emissions are 10.95 t. The estimates omit seasonality, downtime and financing. They support an energy-productivity discussion, separate from the national energy-intensity indicator.
- **Market** — site subscriptions and installer partnerships are proposed routes to market from the supplied brief. The film makes no customer or revenue claim.

