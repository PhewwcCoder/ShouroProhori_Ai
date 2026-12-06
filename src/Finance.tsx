import { useState } from "react";
import { ArrowRight } from "lucide-react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useReducedMotion } from "motion/react";
import { format } from "./data";
import { Panel } from "./shared";
import {
  defaultFinance,
  energyValue,
  projectImpact,
  type FinanceSettings,
  type SimCampus,
} from "./simulation";
import "./finance.css";

function NumberField({
  label,
  value,
  change,
  max,
  step = 1,
}: {
  label: string;
  value: number;
  change: (v: number) => void;
  max: number;
  step?: number;
}) {
  // Keep partially entered decimals editable; commit only a finite, in-range assumption.
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <label className="finance-field">
      {label}
      <input
        type="number"
        min="0"
        max={max}
        step={step}
        value={draft ?? Number(value.toFixed(3))}
        onChange={(e) => {
          setDraft(e.target.value);
          const n = e.target.valueAsNumber;
          if (Number.isFinite(n) && n >= 0 && n <= max) change(n);
        }}
        onBlur={() => setDraft(null)}
      />
    </label>
  );
}

function ImpactChart({
  expected,
  before,
  recovery,
}: {
  expected: number;
  before: number;
  recovery: number;
}) {
  const reduce = useReducedMotion();
  const data = Array.from({ length: 13 }, (_, month) => {
    const days = (365 * month) / 12;
    const base = (before * days) / 1000;
    const after = ((before + recovery) * days) / 1000;
    return {
      month,
      before: base,
      after,
      expected: (expected * days) / 1000,
      gain: [base, after],
    };
  });
  return (
    <section className="panel finance-chart">
      <div className="panel-heading">
        <h2>Annual recovery impact</h2>
        <span className="quiet">Cumulative MWh</span>
      </div>
      <div className="finance-legend">
        <span className="series-before">Without intervention</span>
        <span className="series-after">With maintenance</span>
        <span className="series-target">Healthy expectation</span>
      </div>
      <div className="plot">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <ComposedChart
            data={data}
            margin={{ top: 12, right: 18, left: -8, bottom: 4 }}
            accessibilityLayer
            title="Twelve-month generation projection"
          >
            <CartesianGrid
              vertical={false}
              stroke="var(--line)"
              strokeDasharray="3 5"
            />
            <XAxis
              dataKey="month"
              ticks={[0, 3, 6, 9, 12]}
              tickFormatter={(v) => (v === 0 ? "Start" : "Month " + v)}
              tickLine={false}
              axisLine={false}
              tick={{ fill: "var(--muted)", fontSize: 11 }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fill: "var(--muted)", fontSize: 11 }}
              width={44}
            />
            <Tooltip
              content={({ active, payload }) => {
                const row = payload?.[0]?.payload as
                  (typeof data)[number] | undefined;
                return active && row ? (
                  <div className="chart-tooltip">
                    <strong>Month {row.month}</strong>
                    <span>Without intervention {format(row.before)} MWh</span>
                    <span>With maintenance {format(row.after)} MWh</span>
                    <span>Healthy expectation {format(row.expected)} MWh</span>
                  </div>
                ) : null;
              }}
            />
            <Area
              dataKey="gain"
              fill="var(--sky)"
              fillOpacity={0.3}
              stroke="none"
              isAnimationActive={false}
            />
            <Line
              dataKey="expected"
              stroke="var(--orange-ink)"
              strokeDasharray="5 5"
              dot={false}
              strokeWidth={2}
              isAnimationActive={false}
            />
            <Line
              dataKey="before"
              stroke="var(--muted)"
              dot={false}
              strokeWidth={2}
              isAnimationActive={false}
            />
            <Line
              dataKey="after"
              stroke="var(--blue)"
              dot={false}
              strokeWidth={3}
              isAnimationActive={!reduce}
              animationDuration={200}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <details className="chart-data">
        <summary>View monthly projections</summary>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Month</th>
                <th>Without intervention (MWh)</th>
                <th>With maintenance (MWh)</th>
                <th>Healthy (MWh)</th>
              </tr>
            </thead>
            <tbody>
              {data.slice(1).map((d) => (
                <tr key={d.month}>
                  <td>{d.month}</td>
                  <td>{format(d.before)}</td>
                  <td>{format(d.after)}</td>
                  <td>{format(d.expected)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}

const presets = {
  "University campus": {
    capacity: 100,
    yield: 1250,
    loss: 10,
    recovery: 75,
    tariff: 10,
    cost: 18000,
  },
  "RMG factory": {
    capacity: 450,
    yield: 1320,
    loss: 12,
    recovery: 80,
    tariff: 11,
    cost: 48000,
  },
  Hospital: {
    capacity: 75,
    yield: 1200,
    loss: 8,
    recovery: 70,
    tariff: 10,
    cost: 14000,
  },
  "Commercial building": {
    capacity: 60,
    yield: 1250,
    loss: 9,
    recovery: 75,
    tariff: 10,
    cost: 10000,
  },
  "Solar farm": {
    capacity: 5000,
    yield: 1400,
    loss: 7,
    recovery: 75,
    tariff: 7,
    cost: 280000,
  },
};
function Deployment() {
  const [customer, choose] =
    useState<keyof typeof presets>("University campus");
  const [model, setModel] = useState(presets[customer]);
  const [factor, setFactor] = useState(defaultFinance.emissionFactor);
  const expected = (model.capacity * model.yield) / 365;
  const lost = (expected * model.loss) / 100;
  const impact = projectImpact(
    expected,
    expected - lost,
    (lost * model.recovery) / 100,
    model.cost,
    { ...defaultFinance, tariff: model.tariff, emissionFactor: factor },
  );
  const fields: [keyof typeof model, string, number][] = [
    ["capacity", "Installed capacity (kWp)", 1e7],
    ["yield", "Annual specific yield (kWh/kWp)", 8760],
    ["loss", "Undetected loss (%)", 100],
    ["recovery", "Recovery (%)", 100],
    ["tariff", "Effective electricity value (BDT/kWh)", 1000],
    ["cost", "One-time intervention (BDT)", 1e9],
  ];
  return (
    <details className="disclosure deployment">
      <summary>Customer deployment simulator</summary>
      <p className="fine">
        Explore an illustrative installation independently of the selected
        campus. Each preset assumes a repeatable annual yield.
      </p>
      <div className="finance-fields">
        <label className="finance-field">
          Customer profile
          <select
            value={customer}
            onChange={(e) => {
              const key = e.target.value as keyof typeof presets;
              choose(key);
              setModel(presets[key]);
            }}
          >
            {Object.keys(presets).map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </label>
        {fields.map(([key, label, max]) => (
          <NumberField
            key={key}
            label={label}
            value={model[key]}
            max={max}
            step={0.1}
            change={(n) => setModel((m) => ({ ...m, [key]: n }))}
          />
        ))}
        <NumberField
          label="Illustrative emissions factor (kg CO₂/kWh)"
          value={factor}
          change={setFactor}
          max={5}
          step={0.01}
        />
      </div>
      <dl className="impact-stats">
        <div>
          <dt>Annual recovery</dt>
          <dd>{format(impact.periodRecovery)} kWh</dd>
        </div>
        <div>
          <dt>Gross annual savings</dt>
          <dd>{format(impact.gross)} BDT</dd>
        </div>
        <div>
          <dt>First-year net</dt>
          <dd>{format(impact.net)} BDT</dd>
        </div>
        <div>
          <dt>Payback</dt>
          <dd>
            {impact.paybackDays === null
              ? "No payback"
              : format(impact.paybackDays) + " days"}
          </dd>
        </div>
        <div>
          <dt>Avoided CO₂</dt>
          <dd>{format(impact.avoidedKg / 1000)} t/year</dd>
        </div>
      </dl>
    </details>
  );
}

export type FinanceProps = {
  campus: SimCampus;
  assetId: string;
  selectAsset: (id: string) => void;
  setSettings: (s: FinanceSettings) => void;
  setCost: (id: string, cost: number) => void;
};
export default function Finance({
  campus,
  assetId,
  selectAsset,
  setSettings,
  setCost,
}: FinanceProps) {
  const [scope, setScope] = useState<"asset" | "site">("asset");
  const asset = campus.assets.find((a) => a.id === assetId) ?? campus.assets[0];
  const job = campus.tasks.find((t) => t.asset === asset.id);
  const subject = scope === "site" ? campus : asset;
  const recovery = scope === "site" ? campus.recoverable : asset.estimate;
  const cost = scope === "site" ? campus.cost : (job?.cost ?? 0);
  const settings = campus.settings;
  const impact = projectImpact(
    subject.expected,
    subject.beforeActual,
    recovery,
    cost,
    settings,
  );
  const ctx = scope === "site" ? campus.name : asset.id;
  const fields: [
    keyof Omit<FinanceSettings, "days" | "cloudier">,
    string,
    number,
    number,
  ][] = [
    ["tariff", "Purchased electricity (BDT/kWh)", 1000, 0.1],
    ["exportTariff", "Export credit (BDT/kWh)", 1000, 0.1],
    ["selfUse", "Recovered energy used on site (%)", 100, 1],
    ["recovery", "Default maintenance recovery (%)", 100, 0.1],
    ["emissionFactor", "Illustrative grid factor (kg CO₂/kWh)", 5, 0.01],
  ];
  return (
    <>
      <div className="finance-scope">
        <label className="finance-field">
          Projection scope
          <select
            value={scope === "site" ? "site" : asset.id}
            onChange={(e) => {
              if (e.target.value === "site") setScope("site");
              else {
                setScope("asset");
                selectAsset(e.target.value);
              }
            }}
          >
            <option value="site">{campus.name} · all inverters</option>
            {campus.assets.map((a) => (
              <option key={a.id} value={a.id}>
                {a.id} · {a.location}
              </option>
            ))}
          </select>
        </label>
        <label className="finance-field">
          Projection period
          <select
            value={settings.days}
            onChange={(e) =>
              setSettings({ ...settings, days: Number(e.target.value) })
            }
          >
            {[30, 90, 180, 365].map((n) => (
              <option key={n} value={n}>
                {n} days
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="finance-summary">
        <div>
          <h2>{ctx} recovery estimate</h2>
          <p className="fine">
            Daily energy and maintenance assumptions carried forward for{" "}
            {settings.days} operating days.
          </p>
        </div>
        <dl className="impact-stats">
          <div>
            <dt>Recoverable energy</dt>
            <dd>
              {format(impact.periodRecovery / 1000)} <small>MWh</small>
            </dd>
          </div>
          <div>
            <dt>Net savings</dt>
            <dd>
              {format(impact.net)} <small>BDT</small>
            </dd>
          </div>
          <div>
            <dt>Avoided emissions</dt>
            <dd>
              {format(impact.avoidedKg / 1000)} <small>t CO₂</small>
            </dd>
          </div>
          <div>
            <dt>Generation improvement</dt>
            <dd>
              {impact.improvement === null
                ? "Unavailable"
                : format(impact.improvement) + "%"}
            </dd>
          </div>
        </dl>
      </div>
      <ImpactChart
        expected={subject.expected}
        before={subject.beforeActual}
        recovery={recovery}
      />
      <details className="disclosure">
        <summary>Financial assumptions and loss breakdown</summary>
        <div className="finance-fields">
          {fields.map(([key, label, max, step]) => (
            <NumberField
              key={key}
              label={label}
              value={settings[key]}
              max={max}
              step={step}
              change={(n) => setSettings({ ...settings, [key]: n })}
            />
          ))}
          {scope === "asset" && job && (
            <NumberField
              key={job.asset}
              label="One-time intervention (BDT)"
              value={job.cost}
              max={1e9}
              change={(n) => setCost(job.asset, n)}
            />
          )}
        </div>
        <p className="fine">
          Site assumptions apply to every inverter. An applied recovery
          simulation overrides its inverter’s default recovery rate. Select an
          inverter to adjust its intervention cost.
        </p>
        <dl className="breakdown">
          <div>
            <dt>Pre-intervention daily deficit</dt>
            <dd>{format(impact.deficit)} kWh</dd>
          </div>
          <div>
            <dt>30-day / annual deficit</dt>
            <dd>
              {format(impact.deficit * 30)} / {format(impact.deficit * 365)} kWh
            </dd>
          </div>
          <div>
            <dt>Effective value per recovered kWh</dt>
            <dd>{format(energyValue(settings))} BDT</dd>
          </div>
          <div>
            <dt>Gross value over {settings.days} days</dt>
            <dd>{format(impact.gross)} BDT</dd>
          </div>
          <div>
            <dt>One-time cost</dt>
            <dd>{format(cost)} BDT</dd>
          </div>
          <div>
            <dt>Simple payback</dt>
            <dd>
              {impact.paybackDays === null
                ? "No positive daily savings"
                : format(impact.paybackDays) + " operating days"}
            </dd>
          </div>
        </dl>
        <p className="fine">
          The annual chart repeats the selected day across 365 days with no
          seasonal adjustment. Savings weight self-consumed and exported energy
          at their respective values. Net savings deduct the intervention once.
          Taxes, financing and downtime are excluded.
        </p>
        <p className="fine">
          Avoided CO₂ assumes the recovered electricity displaces generation at
          the chosen illustrative factor. Energy recovery supports SDG 7.3
          efficiency goals. Its official indicator measures economy-wide energy
          intensity.
        </p>
      </details>
      <Panel title="Ranked inspections">
        <p className="fine">
          Critical findings come first. Shorter payback and higher daily value
          break ties. Values use the pre-intervention record.
        </p>
        <div className="saving-list">
          {campus.tasks.map((t) => (
            <a
              key={t.asset}
              href={"#/maintenance/" + t.asset}
              onClick={() => selectAsset(t.asset)}
            >
              <div>
                <strong>{t.title}</strong>
                <small>
                  {t.asset} · {t.priority} priority
                </small>
              </div>
              <div>
                <strong>{format(t.saving)} BDT/day</strong>
                <small>{format(t.recoverable)} kWh/day</small>
              </div>
              <div>
                <strong>
                  {t.paybackDays === null
                    ? "No payback"
                    : format(t.paybackDays) + "-day payback"}
                </strong>
                <small>{format(t.cost)} BDT cost</small>
              </div>
              <ArrowRight size={16} />
            </a>
          ))}
        </div>
        {!campus.tasks.length && (
          <p className="fine">
            No sustained deficit qualified for an intervention.
          </p>
        )}
      </Panel>
      <Deployment />
    </>
  );
}
