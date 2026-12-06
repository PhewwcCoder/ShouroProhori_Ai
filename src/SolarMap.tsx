import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import {
  Activity,
  ArrowRight,
  Box,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Clock3,
  MapPin,
  Route,
  TriangleAlert,
  Zap,
} from "lucide-react";
import { format } from "./data";
import type { SimAsset, SimCampus } from "./simulation";
import "./twin.css";

// The drawing uses site-local coordinates. Height is in drawing units, independent of power.
function point(x: number, y: number, z = 0) {
  return [296 + 1.07 * x - 0.9 * y, 35 + 0.34 * x + 0.51 * y - z];
}
function plane(x: number, y: number, w: number, d: number, z = 0) {
  return [
    point(x, y, z),
    point(x + w, y, z),
    point(x + w, y + d, z),
    point(x, y + d, z),
  ].join(" ");
}
function block(
  x: number,
  y: number,
  width: number,
  depth: number,
  top: number,
  bottom: number,
) {
  return {
    top: plane(x, y, width, depth, top),
    front: [
      point(x, y + depth, top),
      point(x + width, y + depth, top),
      point(x + width, y + depth, bottom),
      point(x, y + depth, bottom),
    ].join(" "),
    side: [
      point(x + width, y, top),
      point(x + width, y + depth, top),
      point(x + width, y + depth, bottom),
      point(x + width, y, bottom),
    ].join(" "),
  };
}
function Cabinet({
  x,
  y,
  large = false,
}: {
  x: number;
  y: number;
  large?: boolean;
}) {
  const w = large ? 20 : 11,
    d = large ? 11 : 7,
    h = large ? 15 : 11;
  const box = block(x, y, w, d, h, 0);
  return (
    <g>
      <polygon
        points={plane(x + 2, y + 2, w + 1, d + 2)}
        fill="#66859c"
        opacity=".32"
      />
      <polygon points={box.side} fill="#59758b" />
      <polygon
        points={box.front}
        fill="#b5c7d2"
        stroke="#617b8d"
        strokeWidth=".7"
      />
      <polygon
        points={box.top}
        fill="#e5edf1"
        stroke="#8097a6"
        strokeWidth=".7"
      />
      {[3, 5, 7].map((z) => (
        <polyline
          key={z}
          points={[point(x + 2, y + d, z), point(x + w * 0.56, y + d, z)].join(
            " ",
          )}
          stroke="#577389"
          strokeWidth=".7"
        />
      ))}
      <circle
        cx={point(x + w * 0.78, y + d, h * 0.66)[0]}
        cy={point(x + w * 0.78, y + d, h * 0.66)[1]}
        r="1.4"
        fill="var(--twin-signal, #07638c)"
      />
    </g>
  );
}
const positions = [
  [12, 12],
  [181, 12],
  [12, 137],
  [181, 137],
];

function Roof({ id }: { id: string }) {
  const roof = block(0, 0, 369, 253, 0, -45);
  const footing = block(-3, -3, 376, 260, -43, -47);
  return (
    <g aria-hidden="true">
      <polygon
        points={plane(11, 7, 373, 257, -49)}
        fill="#8eabbb"
        opacity=".26"
      />
      <polygon points={footing.front} fill="#b5cbd6" />
      <polygon points={footing.side} fill="#99b2c0" />
      <polygon points={roof.front} fill={`url(#${id}-south)`} />
      <polygon points={roof.side} fill={`url(#${id}-east)`} />
      {[0, 1].map((floor) => (
        <g key={floor}>
          <polygon
            points={
              block(0, 0, 369, 253, -9 - 19 * floor, -18 - 19 * floor).front
            }
            fill="#c1d1dc"
          />
          <polygon
            points={
              block(0, 0, 369, 253, -9 - 19 * floor, -18 - 19 * floor).side
            }
            fill="#92acbd"
          />
          {Array.from({ length: 17 }, (_, i) => (
            <polygon
              key={i}
              points={
                block(7 + i * 21, 250, 15, 3, -9 - 19 * floor, -17 - 19 * floor)
                  .front
              }
              fill="#7794a9"
            />
          ))}
          {Array.from({ length: 12 }, (_, i) => (
            <polygon
              key={i}
              points={
                block(367, 4 + i * 21, 2, 15, -9 - 19 * floor, -17 - 19 * floor)
                  .side
              }
              fill="#58788e"
            />
          ))}
        </g>
      ))}
      <polygon
        points={roof.top}
        fill="#f6f8f6"
        stroke="#98adba"
        strokeWidth="1.1"
      />
      <polygon
        points={plane(3, 3, 363, 247)}
        fill="none"
        stroke="#bfced1"
        strokeWidth="2"
      />
      {[118, 242].map((y) => (
        <polyline
          key={y}
          points={[point(3, y), point(365, y)].join(" ")}
          stroke="#d9e0df"
          strokeWidth=".8"
        />
      ))}
      {[161, 332].map((x) => (
        <polyline
          key={x}
          points={[point(x, 3), point(x, 248)].join(" ")}
          stroke="#d9e0df"
          strokeWidth=".8"
        />
      ))}
      {[16, 38, 60].map((y) => (
        <g key={y}>
          <polygon points={block(342, y, 15, 11, 4, 0).front} fill="#94a9b5" />
          <polygon points={block(342, y, 15, 11, 4, 0).side} fill="#7893a2" />
          <polygon
            points={plane(342, y, 15, 11, 4)}
            fill="#d3dfe5"
            stroke="#97aebb"
            strokeWidth=".8"
          />
          <ellipse
            cx={point(349, y + 6, 4)[0]}
            cy={point(349, y + 6, 4)[1]}
            rx="4"
            ry="2"
            fill="none"
            stroke="#7691a2"
          />
        </g>
      ))}
    </g>
  );
}

function signal(asset: SimAsset, hour: number) {
  const p = asset.profile[hour];
  if (p.actual <= 0) return "idle";
  if (p.actual > asset.beforeProfile[hour].actual + 0.00001) return "recovery";
  if (p.expected > 0 && p.normalized <= -8)
    return asset.scenario === "fault" ? "critical" : "review";
  return "normal";
}
const signalNames = {
  idle: "No output",
  recovery: "Projected recovery",
  critical: "Critical deficit",
  review: "Below baseline",
  normal: "Generating",
};

function ElectricalPath({
  points,
  active,
  moving,
}: {
  points: number[][];
  active: boolean;
  moving: boolean;
}) {
  const line = points.join(" ");
  return (
    <g
      className={"twin-wire" + (active ? " active" : "")}
      fill="none"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <polyline points={line} className="twin-conduit" />
      <polyline points={line} className="twin-line" />
      {active && moving && <polyline points={line} className="twin-flow" />}
    </g>
  );
}
function ArrayZone({
  asset,
  index,
  hour,
  active,
  select,
  cycle,
  register,
  id,
}: {
  asset: SimAsset;
  index: number;
  hour: number;
  active: boolean;
  select: () => void;
  cycle: (step: number) => void;
  register: (node: SVGGElement | null) => void;
  id: string;
}) {
  const [x, y] = positions[index];
  const condition = signal(asset, hour);
  const p = asset.profile[hour];
  const shaded = asset.scenario === "shade" && p.normalized <= -8;
  const dusty = asset.scenario === "dust" && p.normalized <= -8;
  return (
    <g
      role="button"
      aria-label={asset.id + ", " + asset.location + ", " + asset.status}
      aria-pressed={active}
      tabIndex={active ? 0 : -1}
      ref={register}
      className={`twin-zone tone-${condition} ${active ? "selected" : ""}`}
      onClick={select}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          select();
        } else if (
          ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)
        ) {
          e.preventDefault();
          cycle(["ArrowRight", "ArrowDown"].includes(e.key) ? 1 : -1);
        }
      }}
    >
      <title>
        {asset.location} / {asset.id} / {signalNames[condition]}
      </title>
      <polygon
        className="twin-array-floor"
        points={plane(x - 5, y - 5, 151, 103)}
      />
      {[0, 1, 2].map((row) => {
        const ry = y + 4 + row * 32;
        const [px, py] = point(x, ry, 9);
        return (
          <g key={row}>
            <polygon
              points={plane(x + 3, ry + 5, 128, 23)}
              fill="#849cab"
              opacity=".35"
            />
            {[5, 60, 121].map((dx) => (
              <polyline
                key={dx}
                points={[
                  point(x + dx, ry + 19, 1),
                  point(x + dx, ry, 9),
                  point(x + dx, ry, 0),
                ].join(" ")}
                fill="none"
                stroke="#8297a5"
                strokeWidth="1.4"
              />
            ))}
            <g transform={`matrix(1.07 .34 -.9 .79 ${px} ${py})`}>
              <use href={`#${id}-rack`} />
              {dusty && (
                <rect width="128" height="23" fill="#eab86d" opacity=".3" />
              )}
              {shaded && (
                <path d="M58 0h51L90 23H39z" fill="#071e34" opacity=".68" />
              )}
            </g>
            <ElectricalPath
              points={[
                point(x + 128, ry + 15),
                point(x + 134, ry + 15),
                point(x + 134, y + 56),
                point(x + 140, y + 56),
              ]}
              active={active}
              moving={p.actual > 0}
            />
          </g>
        );
      })}
      <Cabinet x={x + 138} y={y + 53} />
    </g>
  );
}

export default function SolarMap({
  campus,
  selectedId,
  onSelect,
}: {
  campus: SimCampus;
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  const asset =
    campus.assets.find((a) => a.id === selectedId) ?? campus.assets[0];
  const [hour, setHour] = useState(6);
  const [flow, setFlow] = useState(true);
  const [visible, setVisible] = useState(true);
  const buttons = useRef<(SVGGElement | null)[]>([]);
  const frame = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
    if (frame.current) observer.observe(frame.current);
    return () => observer.disconnect();
  }, []);
  const id = useId().replace(/:/g, "");
  const p = asset.profile[hour];
  const condition = signal(asset, hour);
  const diagnostic = asset.projectedDiagnosis;
  const nextTime =
    String(Number(p.time.slice(0, 2)) + 1).padStart(2, "0") + ":00";
  const recovery = asset.recovered > 0;
  const outputRatio = p.expected > 0 ? Math.min(1, p.actual / p.expected) : 0;
  const affected = asset.deficit > 0;
  const signalText = signalNames[condition];
  const Flag =
    condition === "normal" || condition === "recovery"
      ? CircleCheck
      : TriangleAlert;
  const model = (
    <svg
      className="twin-model"
      viewBox="35 4 725 368"
      role="group"
      aria-label="Selectable isometric rooftop installation"
    >
      <defs>
        <linearGradient id={id + "-south"} x2="0" y2="1">
          <stop stopColor="#edf2f4" />
          <stop offset="1" stopColor="#cad7df" />
        </linearGradient>
        <linearGradient id={id + "-east"} x2="0" y2="1">
          <stop stopColor="#c9d7df" />
          <stop offset="1" stopColor="#a6bac8" />
        </linearGradient>
        <linearGradient id={id + "-glaze"} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#62a4c4" />
          <stop offset=".45" stopColor="#2a638a" />
          <stop offset="1" stopColor="#173c61" />
        </linearGradient>
        <pattern
          id={id + "-cells"}
          width="16"
          height="23"
          patternUnits="userSpaceOnUse"
        >
          <rect
            x=".45"
            y=".5"
            width="15"
            height="22"
            fill={`url(#${id}-glaze)`}
            rx=".9"
          />
          <path
            d="M4.3 1v21M8 1v21M11.7 1v21M1 4.9h14M1 9.3h14M1 13.7h14M1 18.1h14"
            fill="none"
            stroke="#d9eafa"
            strokeOpacity=".53"
            strokeWidth=".38"
          />
          <path d="M1 1h14" stroke="#e7f2f8" strokeWidth=".8" />
        </pattern>
        <g id={id + "-rack"}>
          <rect width="128" height="23" rx=".5" fill="#c1d4df" />
          <rect
            width="128"
            height="23"
            fill={`url(#${id}-cells)`}
            stroke="#486a80"
            strokeWidth=".8"
          />
        </g>
      </defs>
      <Roof id={id} />
      {campus.assets.map((a, i) => {
        const [x, y] = positions[i],
          lineY = i < 2 ? 117 : 241;
        return (
          <g key={a.id} className={"tone-" + signal(a, hour)}>
            <ElectricalPath
              points={[
                point(x + 146, y + 58),
                point(x + 155, y + 58),
                point(x + 155, lineY),
                point(349, lineY),
                point(349, 120),
              ]}
              active={asset.id === a.id}
              moving={a.profile[hour].actual > 0}
            />
          </g>
        );
      })}
      {campus.assets.map((a, i) => (
        <ArrayZone
          key={a.id}
          id={id}
          asset={a}
          index={i}
          hour={hour}
          active={a.id === asset.id}
          select={() => onSelect(a.id)}
          register={(node) => {
            buttons.current[i] = node;
          }}
          cycle={(step) => {
            const next =
              (i + step + campus.assets.length) % campus.assets.length;
            onSelect(campus.assets[next].id);
            buttons.current[next]?.focus();
          }}
        />
      ))}
      <Cabinet x={340} y={115} large />
      <g aria-hidden="true" className="twin-bus-tag">
        <polyline
          points={[point(356, 118, 10), [603, 189], [642, 189]].join(" ")}
          fill="none"
        />
        <text x="646" y="192">
          AC bus
        </text>
      </g>
      {campus.assets.map((a, i) => {
        const [x, y] = positions[i],
          [bx, by] = point(x + 88, y + 3, 10);
        const selected = a.id === asset.id;
        return (
          <g
            key={a.id}
            aria-hidden="true"
            className={
              "twin-tag tone-" + signal(a, hour) + (selected ? " selected" : "")
            }
            pointerEvents="none"
            transform={`translate(${bx},${by})`}
          >
            <path d="M0 0v-7" />
            <circle r="2" />
            <rect x="-30" y="-23" width="60" height="17" rx="3" />
            <circle cx="-21" cy="-14.5" r="2.8" />
            <text x="4" y="-11" textAnchor="middle">
              {a.id}
            </text>
          </g>
        );
      })}
    </svg>
  );
  return (
    <section className="twin" aria-labelledby={id + "-title"}>
      <header className="twin-heading">
        <div>
          <Box size={19} />
          <h2 id={id + "-title"}>Solar digital twin</h2>
        </div>
        <span>
          <MapPin size={14} />
          {campus.name}
        </span>
      </header>
      <div className="twin-layout">
        <div className="twin-viewport">
          <div
            className="twin-drawing"
            ref={frame}
            data-flow={flow && visible}
            style={
              {
                "--twin-speed": 2.35 - 1.6 * outputRatio + "s",
              } as CSSProperties
            }
          >
            <div className="twin-tools">
              <span>Rooftop installation</span>
              <button
                type="button"
                aria-pressed={flow}
                onClick={() => setFlow(!flow)}
              >
                <Route size={14} />
                Energy flow
              </button>
            </div>
            {model}
          </div>
          <div className="twin-replay">
            <div>
              <Clock3 size={15} />
              <label htmlFor={id + "-hour"}>Replay hour</label>
              <output htmlFor={id + "-hour"}>
                {p.time}–{nextTime} <small>UTC+6</small>
              </output>
            </div>
            <div className="twin-scrub">
              <button
                type="button"
                aria-label="Previous replay hour"
                disabled={hour === 0}
                onClick={() => setHour(hour - 1)}
              >
                <ChevronLeft size={15} />
              </button>
              <input
                id={id + "-hour"}
                type="range"
                min={0}
                max={asset.profile.length - 1}
                value={hour}
                aria-valuetext={p.time + " Bangladesh time"}
                onChange={(e) => setHour(Number(e.target.value))}
              />
              <button
                type="button"
                aria-label="Next replay hour"
                disabled={hour === asset.profile.length - 1}
                onClick={() => setHour(hour + 1)}
              >
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        </div>
        <div className={"twin-inspector tone-" + condition}>
          <div className="twin-inspector-top">
            <label htmlFor={id + "-select"}>Inverter inspection</label>
            <select
              id={id + "-select"}
              aria-label="Select inverter zone"
              value={asset.id}
              onChange={(e) => onSelect(e.target.value)}
            >
              {campus.assets.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.id}
                </option>
              ))}
            </select>
          </div>
          <h3>{asset.location}</h3>
          <span className="twin-condition">
            <Flag size={14} />
            {signalText}
          </span>
          <dl className="twin-readings">
            <div>
              <dt>{recovery ? "Projected AC" : "Simulated AC"}</dt>
              <dd>
                {format(p.actual)} <small>kW</small>
              </dd>
            </div>
            <div>
              <dt>Expected AC</dt>
              <dd>
                {format(p.expected)} <small>kW</small>
              </dd>
            </div>
          </dl>
          <dl className="twin-values">
            <div>
              <dt>Hourly deviation</dt>
              <dd>{format(p.normalized)}%</dd>
            </div>
            <div>
              <dt>Daily energy deficit</dt>
              <dd>{format(Math.max(0, asset.expected - asset.actual))} kWh</dd>
            </div>
            <div>
              <dt>Daily loss value</dt>
              <dd>{format(asset.dailyLoss)} BDT</dd>
            </div>
          </dl>
          <div className="twin-finding">
            <strong>
              <Activity size={14} />
              Daily assessment
            </strong>
            <p>{diagnostic.cause}</p>
            <p>{diagnostic.evidence[0]}</p>
          </div>
          <details className="twin-inspection">
            <summary>Recommended inspection</summary>
            <p>{(recovery ? asset.diagnosis : diagnostic).inspection}</p>
          </details>
          <div className="twin-links">
            <a
              href={"#/diagnostics/" + asset.scenario + "/" + asset.id}
              className="text-link"
            >
              {affected ? "Inspect diagnostics" : "Open fault lab"}
              <ArrowRight size={15} />
            </a>
            <a href="#/finance" className="twin-finance">
              <Zap size={13} />
              Recovery value
            </a>
          </div>
        </div>
      </div>
      <footer className="twin-foot">
        <span>Simulated inverter telemetry</span>
        <span>Panel geometry is illustrative. Power is the hourly mean.</span>
      </footer>
    </section>
  );
}
