# সৌরপ্রহরী AI pitch film

The local widescreen pitch follows one fictional solar site from a noon generation gap to a maintenance decision. It was designed for the Aethermind Industry and Enterprise Automation audience. The original Round 1 frontend supplies the product evidence. The model and field-validation sequences describe proposed work.

## Watch and edit

- [English-subtitled MP4](output/Souroprohori-AI.en.mp4)
- [Timed English narration and editable SRT](output/ShouroProhori-AI.en.srt)
- [Three thumbnail concepts](output/thumbnails/)
- [Storyboard](docs/storyboard.md) · [Asset credits and AI disclosures](docs/asset-sources.md) · [Verification and handoff](docs/handoff.md)

The composition is 1920 × 1080, 30 fps and 5,370 frames. Scene boundaries preserve the four sections in the supplied rulebook. The separate production workspace uses the project's blue, solar orange, navy and green, plus its locally bundled typefaces and sun-shield mark.

Run these commands **inside this video folder** with Node 22.12+.

```sh
npm ci
npm run check
npm run studio
npm run render -- --out output/revision-2.mp4
```

Select **ShouroProhori** in Studio. The Props panel exposes the displayed team, closing tagline, English captions and independent voice and music levels. Commit the field edit, save the defaults in Studio and reload to check persistence. Leave `pictureOnly` off for an ordinary viewing copy. A new output filename preserves earlier exports. Set `REMOTION_BROWSER` to a compatible Chrome executable if needed. `FILM_WORKERS` sets render concurrency.

For a reproducible one-off edit, pass a JSON object such as `{"music":0.5,"subtitles":true}` using `--props my-edits.json`. To make scene previews, use `node scripts/render.mjs --picture --stills --seconds 8,28,62,99,162,174`.

## Production handoff

The optional Python utilities use the packages pinned in `requirements-production.txt`. The included picture assets and audio stems are enough to edit and render in Studio with npm.

- Scene boundaries and composition controls live in `src/Root.tsx`. The opening, operator investigation, physics, research, impact and closing layouts live in the three scene modules. `src/visual.tsx` holds typography, geometry and easing.
- Replace captured images under `public/ui/`. To repeat the original interaction capture, serve an isolated checkout of revision `83ed97d` with Vite and run `python scripts/capture.py --url http://localhost:4267`. The capture utility uses Chrome, requests and websocket-client.
- Edit the timed script in `src/voice.json`. `python scripts/sound.py PATH_TO_KOKORO_MODELS` regenerates the two WAV stems, actual caption times and SRT. Supply the existing `kokoro-v1.0.int8.onnx` and `voices-v1.0.bin`. The packaged stems suffice for ordinary rendering.
- The delivered master uses a two-pass finish so speech synthesis and picture rendering can run independently. Render `node scripts/render.mjs --picture --out output/picture-only.mp4`, then run `python scripts/finish.py output/picture-only.mp4 output/new-master.en.mp4`. This finish uses FFmpeg/libass for burned English captions and normalizes the mix. Studio renders its own equivalent caption layout and adjustable gain mix. Choose the two-pass path to reproduce the delivered caption style and loudness.
- Regenerate the three thumbnail directions on Windows with `python scripts/thumbnails.py`.

The project-specific assets are local. Use the output MP4 independently of the website. Submission or publication remains an owner decision.

