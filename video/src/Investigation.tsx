import React from "react";
import { Img, staticFile } from "remotion";
import {
  blue,
  box,
  clamp,
  Header,
  ink,
  Label,
  mono,
  paper,
  Plate,
  rise,
  shot,
  sky,
  StageSVG,
  sun,
  Title,
  Trace,
} from "./visual";
function Capture({
  name,
  x,
  y,
  w,
  h,
  zoom = 1,
  top = false,
}: {
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  zoom?: number;
  top?: boolean;
}) {
  return (
    <div
      style={{
        ...box(x, y, w, h),
        background: "#fff",
        border: "1px solid #a8cee2",
        borderRadius: 9,
        boxShadow: "0 14px 34px #15385215",
        overflow: "hidden",
      }}
    >
      <Img
        src={shot(name)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: top ? "cover" : "contain",
          objectPosition: top ? "top" : "center",
          transform: "scale(" + zoom + ")",
          transformOrigin: "center 35%",
        }}
      />
    </div>
  );
}
export function Product({ t }: { t: number }) {
  const intro = t < 7,
    selected = t >= 11,
    diag = t >= 17;
  return (
    <>
      <Plate />
      <Header
        section="OPERATOR WALKTHROUGH"
        tag="ROUND 1 FRONTEND  /  ILLUSTRATIVE DATA"
      />
      {intro ? (
        <>
          <Label x={76} y={181}>
            FRONTEND PROTOTYPE
          </Label>
          <Title y={228} w={585} size={73}>
            {t < 3.4 ? (
              <>
                Enter the
                <br />
                solar field.
              </>
            ) : (
              <>
                One roof.
                <br />
                Four zones.
              </>
            )}
          </Title>
          <div
            style={{
              ...box(78, 473, 475),
              fontSize: 27,
              color: "#526b7f",
              lineHeight: 1.45,
            }}
          >
            Delta Campus
            <br />5 December 2026 · UTC+6
          </div>
          <Capture
            name={t < 3.4 ? "landing" : "overview"}
            x={622}
            y={136}
            w={907}
            h={605}
            zoom={1 + 0.015 * rise(t, 0, 3.2)}
          />
          {t < 3.4 && (
            <Label x={639} y={748} size={13}>
              LANDING IMAGE GENERATED WITH AI
            </Label>
          )}
        </>
      ) : (
        <>
          <Label x={78} y={118}>
            {diag
              ? "DIAGNOSTICS  /  STORED DUST SCENARIO"
              : "COMMAND CENTER  /  SOLAR ASSET INTELLIGENCE MAP"}
          </Label>
          <Title y={157} size={57}>
            {diag
              ? "A pattern worth inspecting."
              : selected
                ? "East array selected."
                : "Find the affected array."}
          </Title>
          <Capture
            name={diag ? "diagnosis" : selected ? "twin-east" : "twin-before"}
            x={84}
            y={243}
            w={1432}
            h={diag ? 463 : 530}
          />
          {diag && (
            <Label x={88} y={738} color="#a44708">
              SUSPECTED SOILING → CHECK THE MODULE SURFACE
            </Label>
          )}
        </>
      )}
    </>
  );
}
export function Action({ t }: { t: number }) {
  const validation = t >= 11.8;
  return (
    <>
      <Plate />
      <Header
        section="INSPECTION DECISION"
        tag={
          validation
            ? "PROPOSED FIELD VALIDATION"
            : "ROUND 1 FRONTEND  /  ILLUSTRATIVE DATA"
        }
      />
      {validation ? (
        <>
          <Label x={78} y={150}>
            FIELD STUDY DESIGN
          </Label>
          <Title y={199} size={69}>
            Test on the next season.
          </Title>
          <div
            style={{ ...box(80, 322, 1450), fontSize: 32, color: "#526b7f" }}
          >
            CSV inputs: timestamps, irradiance, module temperature and measured
            AC power.
          </div>
          <StageSVG>
            {[
              ["Training history", 0, 555, blue],
              ["Validation", 580, 325, "#297fa8"],
              ["Held-out test", 930, 488, "#15803d"],
            ].map(([name, off, w, c], i) => (
              <g key={name} opacity={0.24 + 0.76 * rise(t, 12 + i * 0.65, 0.8)}>
                <rect
                  x={82 + Number(off)}
                  y="475"
                  width={Number(w)}
                  height="46"
                  rx="3"
                  fill={String(c)}
                />
                <text
                  x={82 + Number(off)}
                  y="570"
                  fill={ink}
                  fontSize="33"
                  fontWeight="650"
                >
                  {name}
                </text>
              </g>
            ))}
            <Trace
              d="M82 622 H1505"
              p={rise(t, 12.5, 3.3)}
              color={blue}
              width={2}
            />
          </StageSVG>
          <Label x={82} y={677}>
            FRONTEND / REACT + TYPESCRIPT + VITE
          </Label>
          <Label x={843} y={677}>
            NEXT / VERIFIED SERVICE RECORDS
          </Label>
        </>
      ) : (
        <>
          <Label x={78} y={119}>
            DELTA CAMPUS / 05 DEC 2026 / UTC+06
          </Label>
          <Title y={160} size={58}>
            {t < 5.6 ? "Follow the residual." : "Decide what to inspect first."}
          </Title>
          <Capture
            name={t < 5.6 ? "residual" : "priorities"}
            x={86}
            y={254}
            w={1428}
            h={480}
          />
        </>
      )}
    </>
  );
}
export function Physics({ t }: { t: number }) {
  const irradiance = rise(t, 5.7, 2),
    temp = rise(t, 12, 2.4),
    ac = rise(t, 19.4, 1.4);
  return (
    <>
      <Plate />
      <Header
        section="PHYSICS OF A HEALTHY ARRAY"
        tag="ILLUSTRATIVE OPERATING POINT"
      />
      <Label x={78} y={119}>
        EXPECTED GENERATION / STEP 01
      </Label>
      <Title y={159} size={62}>
        How much power should we see?
      </Title>
      <StageSVG>
        <g transform="translate(155 490)">
          <g transform="matrix(1 -0.25 .76 .64 0 0)">
            {Array.from({ length: 3 }, (_, r) =>
              Array.from({ length: 4 }, (_, c) => (
                <g
                  key={r + "-" + c}
                  transform={"translate(" + c * 79 + " " + r * 61 + ")"}
                >
                  <rect
                    width="75"
                    height="57"
                    fill="#20597b"
                    stroke="#9bcbdf"
                    strokeWidth="2"
                  />
                  {[1, 2, 3].map((k) => (
                    <line
                      key={k}
                      x1={k * 18}
                      x2={k * 18}
                      y1="2"
                      y2="55"
                      stroke="#7cacc4"
                    />
                  ))}
                  <path d="M1 28 H74" stroke="#97bfd1" />
                </g>
              )),
            )}
          </g>
        </g>
        <circle cx="428" cy="313" r="36" fill="#f3a34c" />
        {[0, 1, 2].map((i) => (
          <Trace
            key={i}
            d={"M" + (404 + i * 21) + " " + (365 + i * 3) + " l-47 83"}
            p={0.18 + 0.82 * irradiance}
            color={sun}
            width={3}
          />
        ))}
        <Trace
          d="M519 544 H610 V370 H662"
          p={rise(t, 1, 3)}
          color={blue}
          width={2.5}
        />
      </StageSVG>
      <Label x={79} y={665}>
        20 kWp / REFERENCE ARRAY
      </Label>
      <Label x={678} y={282}>
        DIRECT CURRENT BASELINE
      </Label>
      <div
        style={{
          ...box(675, 336, 870),
          fontSize: 47,
          fontWeight: 680,
          letterSpacing: -2.1,
          whiteSpace: "nowrap",
        }}
      >
        P<sub>DC</sub> = C{" "}
        <span style={{ opacity: 0.19 + 0.81 * irradiance }}>× (G / 1000)</span>{" "}
        <span style={{ opacity: 0.19 + 0.81 * temp }}>× [1 + γ(T − 25)]</span>
      </div>
      <div style={{ ...box(680, 451, 840), display: "flex", gap: 53 }}>
        {[
          ["Capacity", "20 kWp", 1],
          ["Sunlight", "800 W/m²", irradiance],
          ["Module", "45 °C", temp],
        ].map(([title, val, a]) => (
          <div key={title} style={{ opacity: 0.21 + 0.79 * Number(a) }}>
            <div style={{ fontFamily: mono, color: blue, fontSize: 18 }}>
              {title}
            </div>
            <b style={{ fontSize: 38, color: ink }}>{val}</b>
          </div>
        ))}
      </div>
      <div
        style={{
          ...box(680, 579, 850),
          fontSize: 25,
          color: "#354f63",
          opacity: temp,
        }}
      >
        γ = −0.004/°C · Thermal multiplier 0.92
      </div>
      <div
        style={{
          ...box(678, 653, 850),
          fontSize: 33,
          fontWeight: 730,
          color: blue,
          opacity: ac,
        }}
      >
        14.72 kW DC → 13.28 kW AC
      </div>
      <div
        style={{
          ...box(680, 711, 880),
          fontFamily: mono,
          fontSize: 17,
          color: "#526b7f",
          opacity: ac,
        }}
      >
        6% system loss · 96% efficiency · 20 kW AC limit
      </div>
    </>
  );
}
