import { useMemo, useState } from "react";
import {
  Activity,
  ChartNoAxesCombined,
  CloudSun,
  Gauge,
  Wrench,
} from "lucide-react";
import { format } from "./data";
import { physicsAC, RESIDUAL_THRESHOLD } from "./analysis";
import { evaluate } from "./evaluation";
import { Panel } from "./shared";
import "./analysis.css";

const stages = [
  {
    icon: CloudSun,
    title: "Weather & equipment",
    detail:
      "Align irradiance and module temperature with each inverter’s AC measurement.",
  },
  {
    icon: Gauge,
    title: "Expected AC",
    detail:
      "Apply nameplate capacity, temperature response, conversion losses and inverter clipping.",
  },
  {
    icon: Activity,
    title: "Residual & persistence",
    detail:
      "Compare actual with expected. Group adjoining daylight deficits into inspection windows.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Fault hypothesis",
    detail: "Inspect the timing, duration, depth and available AC/DC evidence.",
  },
  {
    icon: Wrench,
    title: "Maintenance value",
    detail:
      "Convert eligible kWh into projected recovery, avoided purchases and inspection payback.",
  },
];
function Range({
  label,
  unit,
  value,
  change,
  min,
  max,
  step = 1,
}: {
  label: string;
  unit: string;
  value: number;
  change: (n: number) => void;
  min: number;
  max: number;
  step?: number;
}) {
  return (
    <label className="model-slider">
      <span>
        {label}
        <output>
          {value} {unit}
        </output>
      </span>
      <input
        aria-label={label}
        type="range"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(e) => change(+e.currentTarget.value)}
      />
    </label>
  );
}
export default function Architecture() {
  const [capacity, setCapacity] = useState(20),
    [irradiance, setIrradiance] = useState(800);
  const [temperature, setTemperature] = useState(42),
    [coefficient, setCoefficient] = useState(-0.4);
  const report = useMemo(evaluate, []);
  const tempFactor = 1 + (coefficient / 100) * (temperature - 25);
  const dc = ((capacity * irradiance) / 1000) * tempFactor;
  const ac = physicsAC(capacity, irradiance, temperature, coefficient / 100);
  return (
    <>
      <Panel title="From sunlight to an inspection">
        <ol className="model-path">
          {stages.map(({ icon: Icon, title, detail }) => (
            <li key={title}>
              <Icon size={21} aria-hidden="true" />
              <h3>{title}</h3>
              <p>{detail}</p>
            </li>
          ))}
        </ol>
        <details className="model-details">
          <summary>Detection thresholds and missing evidence</summary>
          <p>
            Residual (%) = 100 × (actual AC − expected AC) / expected AC. Values
            at or below {RESIDUAL_THRESHOLD}% require two consecutive
            observations spanning at least 30 minutes. A gap starts a new
            window. The baseline floor is the greater of 0.1 kW and 2% of rated
            capacity when available.
          </p>
          <p>
            The three-hour residual mean needs full coverage. The seven-day
            slope requires observations on seven consecutive Bangladesh
            reporting days. Conversion is AC divided by simultaneous DC, when
            available. These features support an inspection hypothesis. Physical
            verification requires on-site evidence.
          </p>
        </details>
      </Panel>
      <Panel title="Physics formula explorer">
        <div className="physics-lab">
          <div className="physics-controls">
            <Range
              label="Installed DC capacity"
              unit="kWp"
              min={1}
              max={100}
              value={capacity}
              change={setCapacity}
            />
            <Range
              label="Plane-of-array irradiance"
              unit="W/m²"
              min={0}
              max={1200}
              step={10}
              value={irradiance}
              change={setIrradiance}
            />
            <Range
              label="Module temperature"
              unit="°C"
              min={0}
              max={85}
              value={temperature}
              change={setTemperature}
            />
            <Range
              label="Temperature coefficient"
              unit="%/°C"
              min={-0.6}
              max={-0.2}
              step={0.01}
              value={coefficient}
              change={setCoefficient}
            />
          </div>
          <div className="physics-result">
            <span>Expected AC power</span>
            <strong>
              {format(ac)} <small>kW</small>
            </strong>
            <meter
              aria-label="Expected AC relative to inverter rating"
              min={0}
              max={capacity}
              value={ac}
            />
            <dl>
              <div>
                <dt>Temperature adjustment</dt>
                <dd>{format((tempFactor - 1) * 100)}%</dd>
              </div>
              <div>
                <dt>Temperature-adjusted DC</dt>
                <dd>{format(dc)} kW</dd>
              </div>
              <div>
                <dt>AC inverter limit</dt>
                <dd>{capacity} kW</dd>
              </div>
            </dl>
          </div>
        </div>
        <p className="fine">
          DC = capacity × irradiance / 1000 × [1 + γ × (module °C − 25)].
          Expected AC applies 6% system loss and 96% inverter efficiency, then
          clips at the inverter rating. Higher module temperatures reduce output
          at the same irradiance.
        </p>
      </Panel>
      <Panel title="Model evaluation">
        <p>
          A reproducible benchmark compares three predictors on 60 simulated
          healthy days from one 20 kWp instrument. These measurements test the
          method on a controlled generator. Field accuracy requires
          independently measured site data.
        </p>
        <div className="model-split" aria-label="Chronological data split">
          {[
            ["Training", "1–36"],
            ["Validation", "37–48"],
            ["Held-out test", "49–60"],
          ].map(([name, days], i) => (
            <div key={name}>
              <strong>{name}</strong>
              <small>
                Days {days} · {report.counts[i]} rows
              </small>
            </div>
          ))}
        </div>
        <div className="table-wrap">
          <table className="benchmark-table">
            <caption>Power prediction error on synthetic observations</caption>
            <thead>
              <tr>
                <th>Predictor</th>
                <th>Validation MAE (kW)</th>
                <th>Test MAE (kW)</th>
                <th>Test RMSE (kW)</th>
                <th>Test R²</th>
                <th>Test nRMSE</th>
              </tr>
            </thead>
            <tbody>
              {report.scores.map((s) => (
                <tr key={s.name}>
                  <th>{s.name}</th>
                  <td>{s.validation.mae.toFixed(3)}</td>
                  <td>{s.test.mae.toFixed(3)}</td>
                  <td>{s.test.rmse.toFixed(3)}</td>
                  <td>{s.test.r2.toFixed(4)}</td>
                  <td>{s.test.nrmse.toFixed(2)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="fine">
          Lowest validation MAE selects <strong>{report.selected}</strong> for
          this benchmark. The correction is a single multiplicative coefficient
          fitted on training data. nRMSE uses the 20 kWp nameplate scale.
          Uncalibrated installations and uploaded telemetry use the physics-only
          baseline.
        </p>
        <details className="model-details">
          <summary>
            Held-out observations and synthetic anomaly evaluation
          </summary>
          <div className="table-wrap">
            <table>
              <caption>Final test day · hourly average AC (kW)</caption>
              <thead>
                <tr>
                  <th>Hour (UTC+6)</th>
                  <th>Physics</th>
                  <th>Calibrated physics</th>
                  <th>Synthetic observation</th>
                </tr>
              </thead>
              <tbody>
                {report.example.map((r, i) => (
                  <tr key={r.timestamp}>
                    <td>{String(i + 6).padStart(2, "0")}:00</td>
                    <td>{r.baseline.toFixed(2)}</td>
                    <td>{r.corrected.toFixed(2)}</td>
                    <td>{r.actual.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <h3>Detection on injected test intervals</h3>
          <p>
            The 12 held-out days include healthy, broad, time-localized and
            inverter-loss cases at 7.5%, 20% or 52% severity. Ground-truth
            labels are used only for scoring. The fixed threshold can miss
            shallow losses.
          </p>
          <dl className="model-readings">
            {(["precision", "recall", "f1"] as const).map((k) => (
              <div key={k}>
                <dt>
                  {k === "f1" ? "F1" : k === "recall" ? "Recall" : "Precision"}
                </dt>
                <dd>{report.detection[k].toFixed(3)}</dd>
              </div>
            ))}
          </dl>
          <p className="fine">
            {report.detection.tp} true positives · {report.detection.fp} false
            positives · {report.detection.fn} missed · {report.detection.tn}{" "}
            true negatives. Scores describe interval detection on the generator,
            without field labels or physical root-cause validation.
          </p>
          <p>
            Reproduce the fit and evaluation locally with{" "}
            <code>npm run evaluate</code>.
          </p>
        </details>
      </Panel>
      <details className="disclosure">
        <summary>Planned field validation</summary>
        <p>
          Collect aligned irradiance, module temperature, equipment ratings and
          power from healthy operating periods. Reserve later dates and
          additional plants for independent evaluation. Site-specific correction
          and an Isolation Forest comparison require adequate healthy history.
          Verified maintenance records are needed to assess fault hypotheses.
        </p>
      </details>
    </>
  );
}
