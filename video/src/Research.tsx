import React from "react";
import {
  blue,
  box,
  Brand,
  clamp,
  green,
  Header,
  ink,
  Label,
  mono,
  paper,
  Plate,
  rise,
  sky,
  StageSVG,
  sun,
  Title,
  Town,
  Trace,
} from "./visual";
const stages = [
  {
    tab: "INPUT",
    name: "Align the readings",
    tag: "01  /  WEATHER + TELEMETRY",
    lines: [
      "Irradiance and module temperature",
      "Observed AC and optional DC power",
      "Timestamps and interval durations",
    ],
    wave: [
      0.1, 0.16, 0.29, 0.5, 0.68, 0.71, 0.85, 0.79, 0.61, 0.42, 0.22, 0.09,
    ],
  },
  {
    tab: "PREDICT",
    name: "Learn the correction",
    tag: "02  /  EXPECTED AC POWER",
    lines: [
      "Physics-informed baseline",
      "LightGBM correction from healthy history",
      "Weather-adjusted expected AC",
    ],
    wave: [
      0.07, 0.18, 0.32, 0.51, 0.68, 0.83, 0.9, 0.81, 0.63, 0.44, 0.22, 0.09,
    ],
  },
  {
    tab: "SCREEN",
    name: "Find unusual residuals",
    tag: "03  /  ANOMALY SCREENING",
    lines: [
      "Residual = (observed − expected) / expected",
      "Rolling mean and long-term trend",
      "Isolation Forest flags unusual patterns",
    ],
    wave: [
      0.64, 0.65, 0.63, 0.59, 0.62, 0.35, 0.17, 0.27, 0.5, 0.6, 0.65, 0.64,
    ],
  },
  {
    tab: "INSPECT",
    name: "Explain the pattern",
    tag: "04  /  HUMAN REVIEW",
    lines: [
      "Compare timing and AC/DC behaviour",
      "Rank plausible causes for inspection",
      "Estimate value of recoverable energy",
    ],
    wave: [
      0.62, 0.64, 0.6, 0.56, 0.54, 0.48, 0.47, 0.52, 0.56, 0.58, 0.63, 0.64,
    ],
  },
];
export function Pipeline({ t }: { t: number }) {
  const cuts = [0, 5, 10.7, 16.7];
  const idx = cuts.filter((s) => t >= s).length - 1;
  const st = stages[idx],
    s = t - cuts[idx];
  const vals = st.wave;
  const d = vals
    .map((v, i) => (i ? "L" : "M") + (851 + i * 52) + " " + (582 - v * 218))
    .join(" ");
  return (
    <>
      <Plate dark />
      <Header
        dark
        section="TEAM-DESIGNED ML PIPELINE"
        tag="PROPOSED IMPLEMENTATION"
      />
      <Label x={78} y={128} color={sky}>
        {st.tag}
      </Label>
      <Title y={178} size={74} color="white">
        {st.name}
      </Title>
      <div
        style={{
          ...box(82, 330, 709),
          display: "flex",
          flexDirection: "column",
          gap: 28,
        }}
      >
        {st.lines.map((line, i) => (
          <div
            key={line}
            style={{
              opacity: 0.25 + 0.75 * rise(s, i * 0.6, 0.65),
              fontSize: 29,
              lineHeight: 1.32,
              color: i === 2 ? "white" : "#b9d3e3",
              display: "flex",
              gap: 18,
            }}
          >
            <span
              style={{
                color: i === 2 ? "#ffab72" : sky,
                fontFamily: mono,
                fontSize: 22,
                paddingTop: 4,
              }}
            >
              {String(i + 1).padStart(2, "0")}
            </span>
            {line}
          </div>
        ))}
      </div>
      <StageSVG>
        <rect
          x="809"
          y="296"
          width="692"
          height="330"
          fill="#102638"
          stroke="#37566b"
        />
        {[0, 1, 2, 3].map((i) => (
          <line
            key={i}
            x1="847"
            x2="1463"
            y1={380 + i * 58}
            y2={380 + i * 58}
            stroke="#284a60"
          />
        ))}
        <text x="842" y="340" fill="#a5c8dc" fontSize="16" fontFamily={mono}>
          {
            [
              "ALIGNED READINGS",
              "BASELINE + CORRECTION",
              "NORMALIZED RESIDUAL",
              "TEMPORAL SIGNATURE",
            ][idx]
          }{" "}
          / SCHEMATIC
        </text>
        {idx === 1 && (
          <path
            d={vals
              .map(
                (v, i) =>
                  (i ? "L" : "M") + (851 + i * 52) + " " + (582 - v * 193),
              )
              .join(" ")}
            fill="none"
            stroke="#7da9c2"
            strokeDasharray="7 8"
            strokeWidth="3"
          />
        )}
        <Trace
          d={d}
          p={rise(s, 0, 2.9)}
          color={idx >= 2 ? "#ffae70" : sky}
          width={4}
        />
        {vals.map((v, i) => (
          <circle
            key={i}
            cx={851 + i * 52}
            cy={582 - v * 218}
            r={4}
            fill={idx >= 2 ? "#ffae70" : sky}
            opacity={rise(s, i * 0.16, 0.25)}
          />
        ))}
        <line x1="84" x2="1506" y1="682" y2="682" stroke="#43637a" />
        <Trace
          d="M84 682 H1506"
          p={(idx + rise(s, 0.1, 4.2)) / 4}
          color={sky}
          width={3}
        />
        {stages.map((q, i) => (
          <g key={q.tab}>
            <circle
              cx={85 + i * 355}
              cy="682"
              r={i === idx ? 8 : 5}
              fill={i <= idx ? sky : "#7595a7"}
            />
            <text
              x={85 + i * 355}
              y="734"
              fontFamily={mono}
              fontSize="22"
              fill={i === idx ? "white" : "#87a4b6"}
            >
              {q.tab}
            </text>
          </g>
        ))}
      </StageSVG>
    </>
  );
}
export function Impact({ t }: { t: number }) {
  const a = rise(t, 0.6, 3.7),
    b = rise(t, 5.8, 2.3),
    c = rise(t, 11.2, 2);
  const vals = [148.92, 170.82, 175.2];
  return (
    <>
      <Plate />
      <Header
        section="ENERGY PRODUCTIVITY"
        tag="ILLUSTRATIVE ANNUAL PROJECTION"
      />
      <Label x={78} y={134} color={green}>
        SDG 7 / AFFORDABLE AND CLEAN ENERGY
      </Label>
      <Title y={176} size={70}>
        More electricity from the same roof.
      </Title>
      <Label x={80} y={301}>
        ANNUAL GENERATION / MWh
      </Label>
      <StageSVG>
        {[
          "Replay repeated",
          "After projected recovery",
          "Healthy expectation",
        ].map((s, i) => (
          <g key={s}>
            <text x="82" y={369 + i * 115} fontSize="24" fill={ink}>
              {s}
            </text>
            <rect
              x="82"
              y={387 + i * 115}
              height="25"
              width="715"
              fill="#dbe6ec"
            />
            <rect
              x="82"
              y={387 + i * 115}
              height="25"
              width={(vals[i] / 175.2) * 715 * a}
              fill={i === 2 ? blue : i === 1 ? "#557c89" : "#68879a"}
            />
            {i === 1 && (
              <rect
                x={82 + (vals[0] / 175.2) * 715 * a}
                y={387 + i * 115}
                width={(21.9 / 175.2) * 715 * a * b}
                height="25"
                fill={green}
              />
            )}
            <text
              x="822"
              y={409 + i * 115}
              fontFamily={mono}
              fontSize="23"
              fill={ink}
            >
              {vals[i].toFixed(2)}
            </text>
          </g>
        ))}
        <line x1="971" x2="971" y1="295" y2="710" stroke="#abcbd8" />
      </StageSVG>
      <Label x={1020} y={309} color={green}>
        TARGET 7.3 / EFFICIENCY
      </Label>
      <Title x={1013} y={365} w={530} size={78} color={green}>
        {(21.9 * b).toFixed(1)} <span style={{ fontSize: 38 }}>MWh</span>
      </Title>
      <div style={{ ...box(1018, 462, 495), fontSize: 26, color: "#354f63" }}>
        potential annual gain · +14.7%
      </div>
      <div
        style={{
          ...box(1018, 532, 499),
          opacity: c,
          fontSize: 27,
          lineHeight: 1.7,
          color: ink,
        }}
      >
        <b>219,000 BDT</b> avoided cost
        <br />
        <b>10.95 t CO₂</b> potentially avoided
      </div>
      <Label x={81} y={729} size={17}>
        365 IDENTICAL DAYS · 10 BDT/kWh · 0.5 kg CO₂/kWh DISPLACED
      </Label>
    </>
  );
}
export function Market({ t }: { t: number }) {
  return (
    <>
      <Plate />
      <Header
        section="MARKET LAUNCH"
        tag="PROPOSED GO-TO-MARKET  /  BANGLADESH"
      />
      <Label x={78} y={131}>
        PILOT TO PARTNERSHIPS
      </Label>
      <Title y={173} size={72}>
        Start with the facilities team.
      </Title>
      <StageSVG>
        <Trace
          d="M140 568 L370 674 H546 L669 598 H988 L1124 653 H1444"
          p={rise(t, 0.1, 9)}
          width={3}
          color={blue}
        />
        <Town x={274} y={477} scale={1.5} />
        <g opacity={0.18 + 0.82 * rise(t, 1.9, 1.3)}>
          <Town kind="mill" x={788} y={477} scale={1.5} />
        </g>
        <g opacity={0.18 + 0.82 * rise(t, 4.8, 1.3)}>
          <Town kind="home" x={1262} y={477} scale={1.5} />
        </g>
      </StageSVG>
      {[
        ["Campus", "Institutional pilot"],
        ["Garment factory", "Site subscriptions"],
        ["Household", "Installer partnerships"],
      ].map(([a, b], i) => (
        <div
          key={a}
          style={{ ...box(96 + i * 501, 288, 436), textAlign: "center" }}
        >
          <b style={{ fontSize: 32, color: ink }}>{a}</b>
          <div style={{ fontSize: 20, color: blue }}>{b}</div>
        </div>
      ))}
      <Label x={82} y={731}>
        PILOT PROPOSAL / COMPATIBLE INVERTER DATA REQUIRED
      </Label>
    </>
  );
}
export function Close({ t, tagline }: { t: number; tagline: string }) {
  return (
    <>
      <Plate dark />
      <StageSVG>
        <Trace
          d="M0 578 H550 L614 514 H905 L969 450 H1600"
          p={rise(t, 0, 1.65)}
          color="#436578"
          width={2}
        />
        <Trace
          d="M69 732 H1530"
          p={rise(t, 0.2, 1.6)}
          color="#4a768e"
          width={1}
        />
      </StageSVG>
      <Brand x={745} y={166} w={108} />
      <div
        style={{
          ...box(0, 325, 1600),
          textAlign: "center",
          color: "white",
          fontSize: 74,
          fontWeight: 770,
          letterSpacing: -4,
        }}
      >
        <span style={{ fontFamily: "Noto Sans Bengali", letterSpacing: 0 }}>সৌরপ্রহরী</span> AI
      </div>
      <div
        style={{
          ...box(0, 423, 1600),
          textAlign: "center",
          color: "#ffb573",
          fontSize: 50,
          fontWeight: 650,
          letterSpacing: -2,
        }}
      >
        {tagline}
      </div>
      <div
        style={{
          ...box(0, 624, 1600),
          textAlign: "center",
          fontSize: 23,
          letterSpacing: 3,
          color: "#c4dbe7",
          fontFamily: mono,
        }}
      >
        DETECT. DIAGNOSE. RECOVER.
      </div>
    </>
  );
}
