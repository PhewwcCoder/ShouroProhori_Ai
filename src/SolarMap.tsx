import { useId, useRef, useState } from "react";
import {
  ArrowRight,
  CircleCheck,
  Map,
  MapPin,
  OctagonAlert,
  TriangleAlert,
} from "lucide-react";
import { scenarios, type Asset, type Campus } from "./data";
import { Status } from "./shared";

// Map units describe an illustrative site layout. Projection only positions SVG shapes.
function point(x: number, y: number, height = 0) {
  return [228 + x * 1.06 - y * 0.8, 28 + x * 0.29 + y * 0.49 - height];
}
function plate(x: number, y: number, w: number, d: number, h = 0) {
  return [
    point(x, y, h),
    point(x + w, y, h),
    point(x + w, y + d, h),
    point(x, y + d, h),
  ].join(" ");
}
function Wire({
  points,
  className = "",
}: {
  points: number[][];
  className?: string;
}) {
  return (
    <polyline points={points.join(" ")} className={className} fill="none" />
  );
}
function Rack({ x, y }: { x: number; y: number }) {
  const w = 116,
    d = 17;
  return (
    <g className="rack">
      <polygon points={plate(x + 2, y + 4, w, d)} fill="var(--map-rim)" />
      <polygon
        points={[
          point(x, y, 8),
          point(x + w, y, 8),
          point(x + w, y + d, 3),
          point(x, y + d, 3),
        ].join(" ")}
        fill="var(--panel-cell)"
        stroke="var(--panel-edge)"
        strokeWidth="1"
      />
      <polygon
        points={[
          point(x, y + d, 3),
          point(x + w, y + d, 3),
          point(x + w, y + d, 1),
          point(x, y + d, 1),
        ].join(" ")}
        fill="var(--panel-edge)"
      />
      {[1, 2, 3, 4, 5, 6, 7].map((i) => (
        <Wire
          key={i}
          points={[
            point(x + (w * i) / 8, y, 8),
            point(x + (w * i) / 8, y + d, 3),
          ]}
          className="cell-seam"
        />
      ))}
      <Wire
        points={[point(x, y + d / 2, 5.5), point(x + w, y + d / 2, 5.5)]}
        className="cell-seam"
      />
    </g>
  );
}
const anchors = [
  [16, 12],
  [173, 12],
  [16, 127],
  [173, 127],
];
function Zone({
  x,
  y,
  asset,
  active,
  select,
  step,
  buttonRef,
}: {
  x: number;
  y: number;
  asset: Asset;
  active: boolean;
  select: () => void;
  step: (n: number) => void;
  buttonRef: (el: SVGGElement | null) => void;
}) {
  const [nx, ny] = point(x + 130, y + 42, 3);
  return (
    <g
      className={"map-zone " + asset.scenario + (active ? " picked" : "")}
      ref={buttonRef}
      role="button"
      tabIndex={0}
      aria-pressed={active}
      aria-label={asset.id + ", " + asset.location + ", " + asset.status}
      onClick={select}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          select();
        } else if (
          ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"].includes(e.key)
        ) {
          e.preventDefault();
          step(["ArrowRight", "ArrowDown"].includes(e.key) ? 1 : -1);
        }
      }}
    >
      <title>
        {asset.location} — {asset.id} / {asset.status}
      </title>
      <polygon className="zone-ground" points={plate(x - 5, y - 7, 149, 100)} />
      {[0, 1, 2].map((i) => (
        <Rack key={i} x={x + 3} y={y + 5 + i * 25} />
      ))}
      <Wire
        points={[
          point(x + 120, y + 36),
          point(x + 130, y + 36),
          point(x + 130, y + 42),
        ]}
        className="zone-cable"
      />
      <g transform={`translate(${nx} ${ny})`}>
        <path d="M-7 -6 0 -10 9 -7 2 -3Z" fill="var(--sky)" />
        <path d="M-7 -6 2 -3 2 6 -7 3Z" fill="var(--zone-color)" />
        <path d="M2 -3 9 -7 9 2 2 6Z" fill="var(--panel-edge)" />
      </g>
    </g>
  );
}

export default function SolarMap({ campus }: { campus: Campus }) {
  const [selectedId, setSelectedId] = useState(campus.tasks[0].asset);
  const asset = campus.assets.find((a) => a.id === selectedId)!;
  const scenario = scenarios.find((s) => s.id === asset.scenario)!;
  const task = campus.tasks.find((t) => t.asset === asset.id);
  const buttons = useRef<(SVGGElement | null)[]>([]);
  const grid = useId();
  function cycle(index: number, delta: number) {
    const next = (index + delta + campus.assets.length) % campus.assets.length;
    setSelectedId(campus.assets[next].id);
    buttons.current[next]?.focus();
  }
  return (
    <section className="solar-map" aria-label="Solar Asset Intelligence Map">
      <div className="map-heading">
        <div>
          <Map size={19} />
          <h2>Solar Asset Intelligence Map</h2>
        </div>
        <span>Static demo</span>
      </div>
      <div className="map-layout">
        <div className="map-canvas">
          <div className="map-site">
            <MapPin size={14} />
            {campus.name}
            <span className="map-help">Select an array</span>
            <select
              className="map-picker"
              aria-label="Select inverter zone"
              value={asset.id}
              onChange={(e) => setSelectedId(e.target.value)}
            >
              {campus.assets.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.id} / {a.status}
                </option>
              ))}
            </select>
          </div>
          <svg
            className="site-plan"
            viewBox="0 0 620 266"
            role="group"
            aria-label="Isometric campus plan. Select an inverter zone for its details."
          >
            <defs>
              <pattern
                id={grid}
                patternUnits="userSpaceOnUse"
                width="17"
                height="17"
              >
                <circle cx="1" cy="1" r="0.8" fill="var(--map-rim)" />
              </pattern>
            </defs>
            <rect width="620" height="266" fill={`url(#${grid})`} />
            <polygon
              points={plate(-4, -4, 349, 243, -4)}
              fill="var(--map-rim)"
            />
            <polygon
              points={plate(-4, -4, 349, 243)}
              fill="var(--map-base)"
              stroke="var(--blue-line)"
            />
            <g className="bus-lines">
              {anchors.map(([x, y], i) => (
                <Wire
                  key={x + ":" + y}
                  points={[
                    point(x + 130, y + 42),
                    point(x + 144, y + 42),
                    point(x + 144, i < 2 ? 110 : 232),
                    point(330, i < 2 ? 110 : 232),
                    point(330, 110),
                  ]}
                />
              ))}
            </g>
            {campus.assets.map((a, i) => (
              <Zone
                key={a.id}
                x={anchors[i][0]}
                y={anchors[i][1]}
                asset={a}
                active={a.id === asset.id}
                select={() => setSelectedId(a.id)}
                step={(delta) => cycle(i, delta)}
                buttonRef={(el) => {
                  buttons.current[i] = el;
                }}
              />
            ))}
            <g
              className="zone-callouts"
              aria-hidden="true"
              pointerEvents="none"
            >
              {campus.assets.map((a, i) => {
                const [x, y] = anchors[i];
                const [lx, ly] = point(x + 65, y + 43, 3);
                const Icon =
                  a.scenario === "healthy"
                    ? CircleCheck
                    : a.scenario === "fault"
                      ? OctagonAlert
                      : TriangleAlert;
                return (
                  <g
                    key={a.id}
                    transform={`translate(${lx} ${ly})`}
                    className={
                      "map-label " +
                      a.scenario +
                      (a.id === asset.id ? " current" : "")
                    }
                  >
                    <rect x="-45" y="-12" width="90" height="25" rx="4" />
                    <Icon x="-39" y="-8" size={17} />
                    <text x="9" y="6" textAnchor="middle">
                      {a.id}
                    </text>
                  </g>
                );
              })}
            </g>
            <g className="ac-bus">
              <circle cx={point(330, 110)[0]} cy={point(330, 110)[1]} r="4" />
              <Wire points={[point(330, 110), [530, 167], [570, 167]]} />
              <text x="535" y="161">
                AC bus
              </text>
            </g>
          </svg>
          <div className="map-legend">
            <span>
              <CircleCheck size={14} className="healthy-symbol" />
              Healthy
            </span>
            <span>
              <TriangleAlert size={14} className="review-symbol" />
              Review
            </span>
            <span>
              <OctagonAlert size={14} className="fault-symbol" />
              Fault pattern
            </span>
          </div>
        </div>
        <div className="zone-readout" aria-live="polite" aria-atomic="true">
          <div className="zone-heading">
            <h3>
              {asset.id} <small>{asset.location}</small>
            </h3>
            <Status text={asset.status} />
          </div>
          <dl className="zone-values">
            <div>
              <dt>Actual / expected</dt>
              <dd>
                {asset.actual} / {asset.expected} kWh
              </dd>
            </div>
            <div>
              <dt>Daily loss</dt>
              <dd>{asset.dailyLoss} BDT</dd>
            </div>
          </dl>
          <p>
            <strong>Suspected cause</strong>
            {scenario.cause}
          </p>
          <p>
            <strong>Recommended inspection</strong>
            {task?.title ?? "Continue routine monitoring."}
          </p>
          <a
            className="text-link"
            href={"#/diagnostics/" + scenario.id + "/" + asset.id}
          >
            {task ? "Review issue" : "View healthy profile"}
            <ArrowRight size={15} />
          </a>
        </div>
      </div>
    </section>
  );
}
