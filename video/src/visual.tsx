import React from "react";
import { Img, staticFile } from "remotion";
export const ink = "#142d43",
  paper = "#f4f8fc",
  blue = "#0369a1",
  sky = "#38bdf8",
  sun = "#f97316",
  pale = "#a8cee2",
  green = "#15803d";
export const mono = "Plex, monospace";
export const clamp = (x: number) => Math.max(0, Math.min(1, x));
export function rise(t: number, start = 0, len = 0.8) {
  const u = clamp((t - start) / len);
  return u * u * (3 - 2 * u);
}
export const box = (
  x: number,
  y: number,
  w?: number,
  h?: number,
): React.CSSProperties => ({
  position: "absolute",
  left: x,
  top: y,
  width: w,
  height: h,
});
export const shot = (name: string) => staticFile("ui/" + name + ".png");
export function Label({
  x,
  y,
  children,
  color = blue,
  size = 17,
}: {
  x: number;
  y: number;
  children: React.ReactNode;
  color?: string;
  size?: number;
}) {
  return (
    <div
      style={{
        ...box(x, y),
        fontFamily: mono,
        fontSize: size,
        color,
        letterSpacing: 1.8,
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </div>
  );
}
export function Title({
  x = 76,
  y = 120,
  children,
  size = 68,
  color = ink,
  w = 1450,
}: {
  x?: number;
  y?: number;
  children: React.ReactNode;
  size?: number;
  color?: string;
  w?: number;
}) {
  return (
    <div
      style={{
        ...box(x, y, w),
        fontSize: size,
        fontWeight: 790,
        lineHeight: 1.1,
        letterSpacing: -size * 0.047,
        color,
      }}
    >
      {children}
    </div>
  );
}
export function Plate({ dark = false }: { dark?: boolean }) {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundColor: dark ? ink : paper,
        backgroundImage:
          "linear-gradient(" +
          (dark ? "#b6d9f00b" : "#3692b90c") +
          " 1px,transparent 1px),linear-gradient(90deg," +
          (dark ? "#b6d9f00b" : "#3692b90c") +
          " 1px,transparent 1px)",
        backgroundSize: "48px 48px",
      }}
    />
  );
}
export function Header({
  section,
  dark = false,
  tag,
}: {
  section: string;
  dark?: boolean;
  tag: string;
}) {
  return (
    <>
      <div
        style={{
          ...box(74, 38, 1452, 48),
          borderBottom: "1px solid " + (dark ? "#91b4c65c" : "#86b4cb"),
          display: "flex",
          gap: 14,
          alignItems: "flex-start",
          color: dark ? paper : ink,
          fontFamily: mono,
          fontSize: 17,
          letterSpacing: 1.6,
        }}
      >
        <span style={{ color: dark ? sky : blue }}><span style={{ fontFamily: "Noto Sans Bengali", letterSpacing: 0 }}>সৌরপ্রহরী</span> AI</span>
        <span style={{ opacity: 0.48 }}>/</span>
        {section}
        <span
          style={{
            marginLeft: "auto",
            color: dark ? "#c0d4df" : "#526b7f",
            letterSpacing: 1,
          }}
        >
          {tag}
        </span>
      </div>
    </>
  );
}
export function Brand({ x, y, w = 80 }: { x: number; y: number; w?: number }) {
  return (
    <Img src={staticFile("brand/mark.svg")} style={box(x, y, w, w * 1.1)} />
  );
}
export function StageSVG({ children }: { children: React.ReactNode }) {
  return (
    <svg
      width="1600"
      height="900"
      viewBox="0 0 1600 900"
      style={{ position: "absolute", inset: 0, overflow: "hidden" }}
    >
      {children}
    </svg>
  );
}
export function Trace({
  d,
  p,
  color = sun,
  width = 4,
}: {
  d: string;
  p: number;
  color?: string;
  width?: number;
}) {
  return (
    <path
      d={d}
      fill="none"
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      pathLength={1}
      strokeDasharray={1}
      strokeDashoffset={1 - clamp(p)}
    />
  );
}
export function Town({
  kind = "campus",
  x,
  y,
  scale = 1,
}: {
  kind?: "campus" | "mill" | "home";
  x: number;
  y: number;
  scale?: number;
}) {
  const pt = (u: number, v: number, h: number) =>
    [u * 0.88 - v * 0.88, (u + v) * 0.41 - h].join(",");
  const faces = (pairs: number[][]) =>
    pairs.map(([a, b, c]) => pt(a, b, c)).join(" ");
  const shell = (
    u: number,
    v: number,
    w: number,
    d: number,
    h: number,
    key: string,
  ) => (
    <g key={key} stroke="#4681a1" strokeWidth="1.4" strokeLinejoin="round">
      <polygon
        fill="#aac9d9"
        points={faces([
          [u, v + d, h],
          [u + w, v + d, h],
          [u + w, v + d, 0],
          [u, v + d, 0],
        ])}
      />
      <polygon
        fill="#7baac2"
        points={faces([
          [u + w, v, h],
          [u + w, v + d, h],
          [u + w, v + d, 0],
          [u + w, v, 0],
        ])}
      />
      <polygon
        fill="#eaf6fa"
        points={faces([
          [u, v, h],
          [u + w, v, h],
          [u + w, v + d, h],
          [u, v + d, h],
        ])}
      />
      {Array.from({ length: Math.floor(w / 18) }, (_, i) =>
        Array.from({ length: Math.floor(h / 22) }, (_, j) => (
          <polygon
            key={i + "-" + j}
            fill="#386a86"
            stroke="none"
            points={faces([
              [u + 6 + i * 18, v + d, h - 7 - j * 21],
              [u + 15 + i * 18, v + d, h - 7 - j * 21],
              [u + 15 + i * 18, v + d, h - 15 - j * 21],
              [u + 6 + i * 18, v + d, h - 15 - j * 21],
            ])}
          />
        )),
      )}
      {Array.from({ length: Math.floor((d - 8) / 19) }, (_, r) =>
        Array.from({ length: Math.floor((w - 10) / 28) }, (_, c) => {
          const a = u + 6 + c * 28,
            b = v + 5 + r * 19;
          return (
            <g key={r + "-" + c}>
              <polygon
                stroke="#c2e9fa"
                strokeWidth=".9"
                fill="#205a80"
                points={faces([
                  [a, b, h + 6],
                  [a + 26, b, h + 6],
                  [a + 26, b + 16, h + 2],
                  [a, b + 16, h + 2],
                ])}
              />
              <line
                x1={+pt(a + 13, b, h + 6).split(",")[0]}
                y1={+pt(a + 13, b, h + 6).split(",")[1]}
                x2={+pt(a + 13, b + 16, h + 2).split(",")[0]}
                y2={+pt(a + 13, b + 16, h + 2).split(",")[1]}
                stroke="#9ac5d9"
                strokeWidth=".65"
              />
            </g>
          );
        }),
      )}
    </g>
  );
  return (
    <g transform={"translate(" + x + " " + y + ") scale(" + scale + ")"}>
      <polygon
        points={faces([
          [-16, -14, -4],
          [220, -14, -4],
          [220, 135, -4],
          [-16, 135, -4],
        ])}
        fill="#d9eaf0"
        stroke="#a8cee2"
        strokeWidth="2"
      />
      {kind === "campus" ? (
        <>
          {shell(38, 0, 150, 46, 83, "a")}
          {shell(0, 62, 136, 54, 56, "b")}
        </>
      ) : kind === "mill" ? (
        <>
          {shell(0, 0, 184, 90, 41, "a")}
          {shell(146, 89, 48, 34, 31, "b")}
        </>
      ) : (
        <>
          {shell(45, 38, 62, 65, 43, "h")}
          {shell(118, 8, 51, 46, 37, "i")}
        </>
      )}
    </g>
  );
}
