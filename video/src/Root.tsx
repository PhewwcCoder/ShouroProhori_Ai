import React, { useEffect, useState } from "react";
import {
  AbsoluteFill,
  Composition,
  Sequence,
  continueRender,
  delayRender,
  Audio,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { z } from "zod";
import { Opening, Gap, Value } from "./Opening";
import { Product, Physics, Action } from "./Investigation";
import { Pipeline, Impact, Market, Close } from "./Research";
import { box, ink, rise } from "./visual";
import captions from "./captions.json";
const schema = z.object({
  team: z.string(),
  tagline: z.string(),
  subtitles: z.boolean(),
  narration: z.number().min(0).max(1),
  music: z.number().min(0).max(1),
  pictureOnly: z.boolean(),
});
type Props = z.infer<typeof schema>;
const boundaries = [0, 12, 30, 48, 74, 102, 126, 145, 165, 176];
const chapters = [
  "Solar field",
  "Generation gap",
  "Lost value",
  "Operator walkthrough",
  "Physics baseline",
  "Proposed ML",
  "Inspection decision",
  "SDG 7.3",
  "Market launch",
  "Closing mark",
];
const faceCache = new Map<string, Promise<FontFace>>();
function loadFonts() {
  return Promise.all(
    [
      ["Manrope", "brand/manrope.woff2", "200 800"],
      ["Noto Sans Bengali", "brand/NotoSansBengali.ttf", "100 900"],
      ["Plex", "brand/mono.woff2", "500"],
    ].map(([family, file, weight]) => {
      let promise = faceCache.get(family);
      if (!promise) {
        const f = new FontFace(family, "url(" + staticFile(file) + ")", {
          weight,
        });
        promise = f.load().then((face) => {
          (document.fonts as unknown as { add: (f: FontFace) => void }).add(
            face,
          );
          return face;
        });
        faceCache.set(family, promise);
      }
      return promise;
    }),
  );
}
function Film(props: Props) {
  const frame = useCurrentFrame();
  const time = frame / 30;
  const [handle] = useState(() => delayRender("Load the two local typefaces"));
  useEffect(() => {
    loadFonts().then(() => continueRender(handle));
  }, [handle]);
  const scene = boundaries.filter((x) => x <= time).length - 1;
  const elapsed = time - boundaries[scene];
  const draw = (n: number, t: number) =>
    [
      () => <Opening t={t} team={props.team} />,
      () => <Gap t={t} team={props.team} />,
      () => <Value t={t} />,
      () => <Product t={t} />,
      () => <Physics t={t} />,
      () => <Pipeline t={t} />,
      () => <Action t={t} />,
      () => <Impact t={t} />,
      () => <Market t={t} />,
      () => <Close t={t} tagline={props.tagline} />,
    ][n]();
  const cue = (captions as { start: number; end: number; text: string }[]).find(
    (c) => time >= c.start && time < c.end,
  );
  return (
    <AbsoluteFill style={{ background: ink, overflow: "hidden" }}>
      <div
        style={{
          ...box(0, 0, 1600, 900),
          transform: "scale(1.2)",
          transformOrigin: "top left",
          fontFamily: "Manrope, sans-serif",
          color: ink,
          overflow: "hidden",
        }}
      >
        {scene > 0 && elapsed < 0.3 && (
          <div style={{ position: "absolute", inset: 0 }}>
            {draw(scene - 1, boundaries[scene] - boundaries[scene - 1] - 0.01)}
          </div>
        )}
        {boundaries.map((start, i) => (
          <Sequence
            key={start}
            name={chapters[i]}
            layout="none"
            from={start * 30}
            durationInFrames={((boundaries[i + 1] ?? 179) - start) * 30}
          >
            {scene === i && (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  opacity: scene === 0 ? 1 : rise(elapsed, 0, 0.3),
                }}
              >
                {draw(scene, elapsed)}
              </div>
            )}
          </Sequence>
        ))}
        {props.subtitles && !props.pictureOnly && cue && (
          <div
            style={{
              ...box(90, 781, 1420, 94),
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
            }}
          >
            <div
              style={{
                background: "#101e2df2",
                color: "white",
                borderRadius: 6,
                padding: "9px 22px",
                fontSize: 29,
                lineHeight: 1.3,
                maxWidth: 1210,
                textWrap: "balance",
              }}
            >
              {cue.text.split(/(সৌরপ্রহরী)/).map((part,i) => part === "সৌরপ্রহরী" ? <span key={i} style={{fontFamily:"Noto Sans Bengali"}}>{part}</span> : part)}
            </div>
          </div>
        )}
      </div>
      {!props.pictureOnly && (
        <>
          <Audio src={staticFile("audio/voice.wav")} volume={props.narration} />
          <Audio src={staticFile("audio/score.wav")} volume={props.music} />
        </>
      )}
    </AbsoluteFill>
  );
}
export const Root = () => (
  <Composition
    id="ShouroProhori"
    component={Film}
    durationInFrames={5370}
    width={1920}
    height={1080}
    fps={30}
    schema={schema}
    defaultProps={{
      team: "BracU_O(n!)",
      tagline: "Every watt matters.",
      subtitles: true,
      narration: 1,
      music: 0.72,
      pictureOnly: false,
    }}
  />
);
