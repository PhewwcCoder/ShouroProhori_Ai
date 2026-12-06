import { useEffect, useRef, useState } from "react";
import { Download, FileSpreadsheet, FileUp, Trash2 } from "lucide-react";
import { format } from "./data";
import { Panel } from "./shared";
import {
  analyzeCSV,
  MAX_BYTES,
  reportCSV,
  sampleCSV,
  schema,
  type UploadResult,
} from "./telemetry";
import "./analysis.css";

type Loaded = { name: string; result: UploadResult };
let lastUpload: Loaded | null = null;

function download(name: string, content: string) {
  const url = URL.createObjectURL(
    new Blob([content], { type: "text/csv;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Dhaka",
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export default function CsvAnalyzer({ tariff = 10 }: { tariff?: number }) {
  const [loaded, setLoaded] = useState(lastUpload);
  const [selected, setSelected] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [limit, setLimit] = useState(24);
  const generation = useRef(0);
  const chooser = useRef<HTMLInputElement>(null);
  useEffect(
    () => () => {
      generation.current++;
    },
    [],
  );
  const item = loaded?.result[selected];

  function clear() {
    generation.current++;
    lastUpload = null;
    setLoaded(null);
    setSelected(0);
    setError("");
    setBusy(false);
    setLimit(24);
    if (chooser.current) chooser.current.value = "";
  }
  async function load(file?: File) {
    clear();
    const version = generation.current;
    setBusy(true);
    try {
      if (file && file.size > MAX_BYTES)
        throw new Error("Choose a CSV file smaller than 2 MiB.");
      const content = file ? await file.text() : sampleCSV();
      if (generation.current !== version) return;
      const result = analyzeCSV(content);
      const next = { name: file?.name ?? "Synthetic sample", result };
      lastUpload = next;
      setLoaded(next);
    } catch (err) {
      if (generation.current === version)
        setError(
          err instanceof Error ? err.message : "The file could not be read.",
        );
    } finally {
      if (generation.current === version) setBusy(false);
    }
  }
  return (
    <>
      <Panel
        title="Analyze inverter telemetry"
        extra={<FileSpreadsheet size={21} />}
      >
        <p>
          Compare interval-average AC power with a weather-adjusted physics
          baseline. Files are processed in this browser tab.
        </p>
        <div className="csv-inputs">
          <label className="csv-file">
            <FileUp size={22} />
            <span>
              Upload telemetry CSV
              <small>UTF-8 CSV · 2 MiB · up to 12,000 records</small>
            </span>
            <input
              ref={chooser}
              type="file"
              accept=".csv,text/csv"
              onChange={(e) => {
                const file = e.currentTarget.files?.[0];
                if (file) void load(file);
              }}
            />
          </label>
          <button className="btn" onClick={() => void load()}>
            Analyze sample
          </button>
          <button
            className="text-link"
            onClick={() => download("solar-telemetry-sample.csv", sampleCSV())}
          >
            <Download size={15} />
            Download sample CSV
          </button>
        </div>
        {busy && <p role="status">Reading telemetry…</p>}
        {error && (
          <p role="alert" className="csv-error">
            {error}
          </p>
        )}
        <details className="model-details">
          <summary>CSV schema and measurement assumptions</summary>
          <dl className="csv-schema">
            {schema.map(([key, description]) => (
              <div key={key}>
                <dt>
                  <code>{key}</code>
                </dt>
                <dd>{description}</dd>
              </div>
            ))}
          </dl>
          <p className="fine">
            Each row must contain weather and power averaged over the same
            interval. Convert instantaneous readings before import. Missing
            intervals are excluded. The baseline uses 96% conversion efficiency,
            6% system loss and a −0.4%/°C temperature coefficient. Validate
            these assumptions against site equipment.
          </p>
        </details>
      </Panel>
      {loaded && item && (
        <Panel
          title="Diagnostic report"
          extra={
            <button className="text-link" onClick={clear}>
              <Trash2 size={15} />
              Clear data
            </button>
          }
        >
          <div className="csv-report-head">
            <p role="status">
              {loaded.name} · {loaded.result.length}{" "}
              {loaded.result.length === 1 ? "inverter" : "inverters"} ·
              physics-only estimate
            </p>
            <label className="model-field">
              Report asset
              <select
                value={selected}
                onChange={(e) => {
                  setSelected(Number(e.target.value));
                  setLimit(24);
                }}
              >
                {loaded.result.map((g, i) => (
                  <option key={i} value={i}>
                    {[g.plant, g.asset].filter(Boolean).join(" / ")}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <dl className="model-readings">
            <div>
              <dt>Expected AC</dt>
              <dd>{format(item.analysis.expectedKWh)} kWh</dd>
            </div>
            <div>
              <dt>Actual AC</dt>
              <dd>{format(item.analysis.actualKWh)} kWh</dd>
            </div>
            <div>
              <dt>Eligible deficit</dt>
              <dd>{format(item.analysis.deficitKWh)} kWh</dd>
            </div>
            <div>
              <dt>Estimated gross loss</dt>
              <dd>{format(item.analysis.deficitKWh * tariff)} BDT</dd>
            </div>
          </dl>
          <p className="fine">
            {item.analysis.points.length} observed intervals ·{" "}
            {item.missingIntervals} missing between records · {format(tariff)}{" "}
            BDT per displaced kWh. Gross loss assumes each missing kWh of
            generation would offset purchased electricity.
          </p>
          <h3>{item.analysis.status}</h3>
          <p>
            {item.analysis.cause} {item.analysis.inspection}
          </p>
          <ul className="model-evidence">
            {item.analysis.evidence.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
          <p className="fine">{item.analysis.alternative}</p>
          <details className="model-details">
            <summary>
              Affected intervals ({item.analysis.intervals.length})
            </summary>
            {item.analysis.intervals.length ? (
              <ol>
                {item.analysis.intervals.slice(0, 100).map((p) => (
                  <li key={p.start}>
                    {dateFormat.format(p.start)} – {dateFormat.format(p.end)}{" "}
                    (UTC+6), minimum residual {format(p.minResidual)}%
                  </li>
                ))}
              </ol>
            ) : (
              <p>No sustained deficit windows.</p>
            )}
            {item.analysis.intervals.length > 100 && (
              <p>
                First 100 windows shown. Export the report for every interval.
              </p>
            )}
          </details>
          <details className="model-details">
            <summary>Expected power, actual power and residuals</summary>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Start (UTC+6)</th>
                    <th>Expected kW</th>
                    <th>Actual kW</th>
                    <th>Residual</th>
                    <th>Detection</th>
                  </tr>
                </thead>
                <tbody>
                  {item.analysis.points.slice(0, limit).map((p) => (
                    <tr key={p.timestamp}>
                      <td>{dateFormat.format(p.timestamp)}</td>
                      <td>{format(p.expected)}</td>
                      <td>{format(p.actual)}</td>
                      <td>
                        {p.normalized === null
                          ? "Low baseline"
                          : format(p.normalized) + "%"}
                      </td>
                      <td>
                        {p.anomaly
                          ? "Sustained deficit"
                          : p.thresholdExceeded
                            ? "Isolated deficit"
                            : p.normalized === null
                              ? "Unavailable"
                              : "Within threshold"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {limit < item.analysis.points.length && (
              <button
                className="text-link"
                onClick={() => setLimit((n) => n + 24)}
              >
                Show 24 more intervals
              </button>
            )}
          </details>
          <button
            className="btn btn-primary model-export"
            onClick={() =>
              download(
                "solar-diagnostics.csv",
                reportCSV(loaded.result, tariff),
              )
            }
          >
            <Download size={16} />
            Export diagnostic CSV
          </button>
        </Panel>
      )}
    </>
  );
}
