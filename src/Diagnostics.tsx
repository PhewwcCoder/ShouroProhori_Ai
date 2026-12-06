import { useState, lazy, Suspense } from "react";
import { ArrowRight, RotateCcw, FlaskConical, Wrench } from "lucide-react";
import { RESIDUAL_THRESHOLD } from "./analysis";
import { format, scenarios } from "./data";
import type { AssetEdit, SimAsset, SimCampus } from "./simulation";
import { Panel, Status } from "./shared";

const ProfileChart = lazy(() => import("./Charts"));
type Injection = NonNullable<AssetEdit["injection"]>;
type Edit = (patch: Partial<AssetEdit>) => void;
const clock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Dhaka",
  hour: "2-digit",
  minute: "2-digit",
});

const presets: Record<Injection["type"], Omit<Injection, "type">> = {
  healthy: { severity: 0, startHour: 6, duration: 12 },
  dust: { severity: 20, startHour: 6, duration: 12 },
  shade: { severity: 45, startHour: 11, duration: 4 },
  fault: { severity: 90, startHour: 11, duration: 3 },
};
const nameOf = (id: string) =>
  scenarios.find((s) => s.id === id)?.name ?? "Unclassified shortfall";

function FaultControls({ asset, edit }: { asset: SimAsset; edit: Edit }) {
  const [draft, setDraft] = useState<Injection>(
    asset.edit.injection ?? { type: "dust", ...presets.dust },
  );
  const healthy = draft.type === "healthy";
  return (
    <section
      className="panel lab-controls"
      aria-label="Synthetic fault injection"
    >
      <div className="panel-heading">
        <h2>Fault injection lab</h2>
        <FlaskConical size={20} />
      </div>
      <p>
        Apply a synthetic input to {asset.id}. The detector reads the resulting
        measurements.
      </p>
      <div className="lab-fields">
        <label>
          Fault type
          <select
            value={draft.type}
            onChange={(e) => {
              const type = e.target.value as Injection["type"];
              setDraft({ type, ...presets[type] });
            }}
          >
            {scenarios.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Severity <output>{draft.severity}%</output>
          <input
            type="range"
            min="0"
            max="100"
            disabled={healthy}
            value={draft.severity}
            onChange={(e) => setDraft({ ...draft, severity: +e.target.value })}
          />
        </label>
        <label>
          Start time
          <select
            disabled={healthy}
            value={draft.startHour}
            onChange={(e) => {
              const startHour = +e.target.value;
              setDraft({
                ...draft,
                startHour,
                duration: Math.min(draft.duration, 18 - startHour),
              });
            }}
          >
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i} value={i + 6}>
                {String(i + 6).padStart(2, "0")}:00
              </option>
            ))}
          </select>
        </label>
        <label>
          Duration
          <select
            disabled={healthy}
            value={draft.duration}
            onChange={(e) => setDraft({ ...draft, duration: +e.target.value })}
          >
            {Array.from({ length: 18 - draft.startHour }, (_, i) => (
              <option key={i} value={i + 1}>
                {i + 1} h
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="lab-actions">
        <button
          className="btn btn-primary"
          onClick={() => edit({ injection: draft, recovery: undefined })}
        >
          {healthy ? "Apply healthy input" : "Inject fault"}
        </button>
        <button
          className="btn subtle"
          disabled={!asset.edit.injection && asset.edit.recovery === undefined}
          onClick={() => edit({ injection: undefined, recovery: undefined })}
        >
          <RotateCcw size={15} />
          Reset to replay
        </button>
      </div>
      {asset.edit.injection && (
        <p className="lab-result" role="status">
          Injected input: <strong>{nameOf(asset.edit.injection.type)}</strong> ·{" "}
          {asset.edit.injection.severity}%. Detector hypothesis:{" "}
          <strong>{nameOf(asset.diagnosis.kind)}</strong>.
        </p>
      )}
    </section>
  );
}

export function Recovery({
  asset,
  edit,
  defaultRate,
}: {
  asset: SimAsset;
  edit: Edit;
  defaultRate: number;
}) {
  const [rate, setRate] = useState(
    asset.edit.recovery ?? Math.round(defaultRate),
  );
  const applied = asset.edit.recovery !== undefined;
  return (
    <section className="panel recovery-controls">
      <div className="panel-heading">
        <h2>Simulate maintenance recovery</h2>
        <Wrench size={19} />
      </div>
      <p>
        {asset.deficit > 0
          ? asset.diagnosis.inspection
          : "Select an underperforming inverter or inject a fault to estimate a repair."}
      </p>
      <label className="range-field">
        Recoverable share of {format(asset.deficit)} kWh{" "}
        <output>{rate}%</output>
        <input
          type="range"
          min="0"
          max="100"
          disabled={!asset.deficit}
          value={rate}
          onChange={(e) => setRate(+e.target.value)}
        />
      </label>
      <div className="lab-actions">
        <button
          className="btn btn-primary"
          disabled={!asset.deficit}
          onClick={() => edit({ recovery: rate })}
        >
          Simulate recovery
        </button>
        <button
          className="btn subtle"
          disabled={!applied}
          onClick={() => edit({ recovery: undefined })}
        >
          Reset recovery
        </button>
      </div>
      {applied && (
        <p className="lab-result" role="status">
          Projected gain <strong>{format(asset.recovered)} kWh</strong> ·{" "}
          {format(asset.beforeActual)} → {format(asset.actual)} kWh. Repair
          verification requires follow-up measurements.
        </p>
      )}
    </section>
  );
}

export default function Diagnostics({
  campus,
  asset,
  select,
  edit,
}: {
  campus: SimCampus;
  asset: SimAsset;
  select: (id: string) => void;
  edit: Edit;
}) {
  const [range, setRange] = useState("Full day");
  const d = asset.diagnosis;
  const projection = asset.edit.recovery !== undefined;
  const start = range === "Afternoon" ? 12 : 6;
  const end = range === "Morning" ? 12 : 18;
  const profile = asset.beforeProfile
    .map((p, i) => ({
      ...p,
      normalized: d.points[i]?.normalized,
      anomaly: d.points[i]?.anomaly,
      projected: projection ? asset.profile[i].actual : undefined,
    }))
    .filter((p) => +p.time.slice(0, 2) >= start && +p.time.slice(0, 2) < end);
  const evidence = [
    ["Latest residual", d.features.current, "%"],
    ["Last 3 h mean", d.features.rolling3h, "%"],
    ["7-day slope", d.features.trend7d, " pp/day"],
    [
      "AC / DC",
      d.features.conversion == null ? null : d.features.conversion * 100,
      "%",
    ],
  ] as const;
  return (
    <>
      <div className="investigation-head">
        <label>
          Investigate inverter{" "}
          <select value={asset.id} onChange={(e) => select(e.target.value)}>
            {campus.assets.map((a) => (
              <option key={a.id} value={a.id}>
                {a.id} / {a.location}
              </option>
            ))}
          </select>
        </label>
        <a className="text-link" href="#/overview">
          View on twin <ArrowRight size={15} />
        </a>
      </div>
      <div className="lab-grid">
        <FaultControls key={asset.id} asset={asset} edit={edit} />
        <section className="panel hypothesis">
          <div className="panel-heading">
            <h2>Diagnostic finding</h2>
            <Status text={d.severity} />
          </div>
          <h3>{d.cause}</h3>
          <p>{d.evidence.join(" ")}</p>
          <p>
            <strong>Other explanations</strong> {d.alternative}
          </p>
          <a className="text-link" href={"#/maintenance/" + asset.id}>
            Inspect work orders <ArrowRight size={15} />
          </a>
        </section>
      </div>
      <div className="section-tools">
        <h2>Inverter response</h2>
        <label>
          Time range{" "}
          <select value={range} onChange={(e) => setRange(e.target.value)}>
            {["Full day", "Morning", "Afternoon"].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="equal-grid">
        <Panel title="Hourly AC generation">
          <Suspense fallback={<p>Opening chart…</p>}>
            <ProfileChart data={profile} projected={projection} />
          </Suspense>
        </Panel>
        <Panel title="Normalized residual">
          <Suspense fallback={<p>Opening chart…</p>}>
            <ProfileChart data={profile} residual />
          </Suspense>
          <p className="fine">
            Screening threshold {RESIDUAL_THRESHOLD}%. Bars show the
            pre-intervention measurements. Flagged intervals require sustained
            loss.
          </p>
        </Panel>
      </div>
      <Panel title="Feature evidence">
        <dl className="instrument-strip">
          {evidence.map(([label, value, unit]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value == null ? "Unavailable" : format(value) + unit}</dd>
            </div>
          ))}
        </dl>
        <p className="fine">
          {d.intervals.length
            ? "Detected windows (UTC+6): " +
              d.intervals
                .map((i) => clock.format(i.start) + "–" + clock.format(i.end))
                .join(", ")
            : "No sustained anomaly window detected."}{" "}
          Seven-day trends require multiple days of history. DC conversion
          requires paired DC and AC readings.
        </p>
      </Panel>
      <Recovery
        key={asset.id}
        asset={asset}
        edit={edit}
        defaultRate={campus.settings.recovery}
      />
      <div className="section-tools">
        <a className="text-link" href="#/finance">
          Review projected financial impact <ArrowRight size={15} />
        </a>
        <a className="text-link" href="#/architecture">
          Model and validation <ArrowRight size={15} />
        </a>
      </div>
    </>
  );
}
