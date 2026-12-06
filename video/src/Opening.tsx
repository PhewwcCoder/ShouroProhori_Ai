import React from "react";
import { Img, staticFile } from "remotion";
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
  Trace,
} from "./visual";
export function Opening({ t, team }: { t: number; team: string }) {
  const reveal = rise(t, 0.12, 1.4);
  return (
    <>
      <Img
        src={staticFile("brand/solar-field.webp")}
        style={{
          ...box(0, 0, 1600, 900),
          objectFit: "cover",
          objectPosition: "67% center",
          transform: "scale(" + (1.04 + 0.004 * t) + ")",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(90deg,rgba(10,32,46,.88),rgba(10,32,46,.56) 47%,rgba(10,32,46,.04) 88%),linear-gradient(0deg,#0e253ab0,transparent 42%)",
        }}
      />
      <Header dark section="FIELD NOTES" tag="" />
      <div style={{ ...box(1115, 31, 414), textAlign: "right" }}>
        <span
          style={{
            background: "#142d43e8",
            borderRadius: 3,
            padding: "6px 12px",
            color: "white",
            fontFamily: mono,
            fontSize: 16,
          }}
        >
          AI-GENERATED SOLAR FIELD
        </span>
      </div>
      <div
        style={{
          opacity: reveal,
          transform: "translateY(" + (1 - reveal) * 20 + "px)",
        }}
      >
        <Label x={78} y={219} color="#ffba72">
          ROOFTOP SOLAR / BANGLADESH
        </Label>
        <Title y={267} size={99} color="white">
          Installing solar panels
          <br />
          is only half
          <br />
          the solution.
        </Title>
      </div>
      <StageSVG>
        <Trace
          d="M 1510 204 L 1264 528 L 1196 573 L 1018 573 L 936 650 L 780 650"
          p={rise(t, 3, 7)}
          color="#ffbc75"
          width={2.5}
        />
        <circle
          cx="1264"
          cy="528"
          r={9 + 5 * Math.sin(t * 2)}
          stroke="#ffc88e"
          fill="none"
          opacity={rise(t, 4, 1) * 0.85}
        />
      </StageSVG>
      <Label x={78} y={702} color="#dbeef4">
        A FILM BY {team}
      </Label>
    </>
  );
}
const expected = [4, 16, 32, 48, 64, 72, 76, 64, 48, 32, 16, 8],
  actual = [4, 16, 31, 47, 62, 52, 48, 52, 41, 31, 16, 8];
const path = (arr: number[]) =>
  arr
    .map(
      (v, i) =>
        (i === 0 ? "M" : "L") + " " + (674 + i * 70) + " " + (612 - v * 4.2),
    )
    .join(" ");
export function Gap({ t, team }: { t: number; team: string }) {
  const cut = rise(t, 10.7, 1);
  const chartBlue = path(expected),
    orange = path(actual);
  return (
    <>
      <Plate />
      <Header
        section="GENERATION PROFILE"
        tag="DELTA CAMPUS  /  FICTIONAL REPLAY"
      />
      <Label x={76} y={158}>
        05 DEC 2026 / UTC+06
      </Label>
      <div style={{ opacity: 1 - cut }}>
        <Title y={218} size={80} w={570}>
          The electricity
          <br />
          you never knew
          <br />
          you lost.
        </Title>
      </div>
      <div style={{ opacity: cut }}>
        <Brand x={78} y={215} w={80} />
        <Title y={335} size={67} w={580}>
          <span style={{ fontFamily: "Noto Sans Bengali", letterSpacing: 0 }}>সৌরপ্রহরী</span> AI
        </Title>
        <Title y={425} size={42} w={540} color={blue}>
          Every watt matters.
        </Title>
        <Label x={78} y={515}>
          TEAM / {team}
        </Label>
      </div>
      <Label x={677} y={193} size={18}>
        HOURLY ENERGY / kWh
      </Label>
      <StageSVG>
        {[0, 20, 40, 60, 80].map((v) => (
          <g key={v}>
            <line
              x1="674"
              x2="1450"
              y1={612 - v * 4.2}
              y2={612 - v * 4.2}
              stroke="#bdd3df"
            />
            <text
              x="653"
              y={618 - v * 4.2}
              fill="#526b7f"
              textAnchor="end"
              fontSize="17"
              fontFamily={mono}
            >
              {v}
            </text>
          </g>
        ))}
        <path
          d={
            chartBlue +
            " " +
            actual
              .map((_, j) => {
                let i = 11 - j;
                return "L " + (674 + i * 70) + " " + (612 - actual[i] * 4.2);
              })
              .join(" ") +
            " Z"
          }
          fill={sun}
          opacity={0.28 * rise(t, 5, 2)}
        />
        <Trace d={chartBlue} p={rise(t, 0.2, 4.2)} color={blue} width={5} />
        <Trace d={orange} p={rise(t, 4, 3.4)} width={5} />
        {["06:00", "09:00", "12:00", "15:00", "17:00"].map((v, i) => (
          <text
            key={v}
            x={674 + [0, 3, 6, 9, 11][i] * 70}
            y="651"
            fill="#526b7f"
            textAnchor="middle"
            fontSize="17"
            fontFamily={mono}
          >
            {v}
          </text>
        ))}
        <g opacity={rise(t, 6, 1)}>
          <line
            x1="1094"
            x2="1094"
            y1="298"
            y2="406"
            stroke={sun}
            strokeDasharray="4 5"
          />
          <circle cx="1094" cy="410" r="7" fill={sun} />
          <text x="1120" y="385" fontSize="20" fontWeight="700" fill="#a44708">
            Noon deficit
          </text>
        </g>
      </StageSVG>
      <Label x={78} y={694} size={15}>
        DUST / SHADE / EQUIPMENT FAULTS
      </Label>
      <Label x={680} y={694} color={blue}>
        ━ EXPECTED
      </Label>
      <Label x={902} y={694} color="#a44708">
        ━ REPLAYED OUTPUT
      </Label>
    </>
  );
}
export function Value({ t }: { t: number }) {
  const money = rise(t, 5.5, 1);
  const recovered = rise(t, 10, 0.9);
  return (
    <>
      <Plate dark />
      <Header
        dark
        section="COST OF LOST GENERATION"
        tag="ILLUSTRATIVE DAY  /  DELTA CAMPUS"
      />
      <Label x={80} y={148} color={sky}>
        01 ENERGY BALANCE
      </Label>
      <Title y={207} w={786} size={70} color="white">
        A shortfall has
        <br />a price.
      </Title>
      <div
        style={{
          ...box(85, 423, 620),
          fontFamily: mono,
          fontSize: 25,
          color: "#d4e5ed",
          lineHeight: 2.15,
        }}
      >
        480 kWh expected
        <br />
        408 kWh delivered
        <br />
        <span style={{ color: "#ffad70" }}>72 kWh missing</span>
      </div>
      <StageSVG>
        <path d="M710 160V694" stroke="#416175" />
        <Trace d="M83 650 H580 L621 613 H676" p={rise(t, 1, 4)} color={sky} />
      </StageSVG>
      <Label x={777} y={153} color="#ffad70">
        02 GROSS LOSS AT 10 BDT/kWh
      </Label>
      <div
        style={{
          ...box(775, 186),
          fontSize: 114,
          letterSpacing: -7,
          fontWeight: 760,
          color: "white",
        }}
      >
        {Math.round(720 * rise(t, 0.7, 4.2))}{" "}
        <small style={{ fontSize: 41, letterSpacing: 0, color: "#c5d8e3" }}>
          BDT / day
        </small>
      </div>
      <div style={{ opacity: money }}>
        <Label x={782} y={377} color={sky}>
          IF 60 OF 72 kWh ARE RECOVERED
        </Label>
        <Title x={775} y={417} size={67} color="#93e4b7" w={740}>
          600 BDT / day
        </Title>
      </div>
      <div
        style={{
          opacity: recovered,
          ...box(782, 552, 705),
          color: "#dbe9f1",
          fontSize: 25,
          lineHeight: 1.55,
        }}
      >
        At 3,600 BDT in service costs, simple payback is{" "}
        <b style={{ color: "white" }}>6 operating days.</b>
      </div>
      <Label x={80} y={736} color="#a9c0ce" size={16}>
        ASSUMES CONSTANT DAILY RECOVERY AND FULL ON-SITE USE
      </Label>
    </>
  );
}
