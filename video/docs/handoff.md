# Production handoff

The film, English SRT and thumbnail candidates are in `output/`. The main composition is **ShouroProhori**. The local project runs independently from the Vite website. The ten named scenes follow the timestamps in the [storyboard](storyboard.md).

## Picture and evidence

The reporting day is 5 December 2026 in Bangladesh time. The fixture-only frontend at revision `83ed97d` supplied the original landing, rooftop map, selected inverter, dust example, residuals and maintenance priorities. The original fixture reconciliation passed for Delta and Riverside. The working tree's newer fault injection, recovery controls and CSV analyzer belong to a separate development version. The film depicts a stored scenario, a conditional recovery calculation and a proposed field-validation design.

The field image carries a generation disclosure. Three schematic buildings illustrate potential market segments. The film uses local images, an original synthesized score and purpose-generated English narration. See the [asset inventory](asset-sources.md).

## Revision procedure

1. Review the storyboard and move to the relevant named scene in Studio. The presentation coordinates are based on a 1600 × 900 artboard scaled to full HD.
2. Change the wording, brand props or scene source. Replace screenshots with captures from the same frontend version if the cut is still intended to represent Round 1.
3. For narration revisions, change `src/voice.json` and regenerate the voice, score and cue files together. The speech generator caches completed takes outside the project. The SRT can also be edited independently for distribution.
4. Render a new MP4 following the [workspace README](../README.md). Check representative scene boundaries, then run `python scripts/verify.py output/YOUR_FILE.mp4` for an export with the supplied timing and mix.

## Checks

The video workspace passed TypeScript checking. Picture previews covered all ten scenes. Visual review found an overlap on the campus drawing, which was corrected before the master picture render. A real team-name change through Studio's Props panel persisted after reload and appeared in a newly rendered still. The original team name was restored.

The [export verification record](verification.json) contains the final stream metadata, complete decode result, measured loudness and cue checks. The [contact sheet](../output/storyboard.jpg) samples the completed MP4, including frames with subtitles.

The film is a local production artifact. Competition eligibility and external submission are separate owner decisions.

