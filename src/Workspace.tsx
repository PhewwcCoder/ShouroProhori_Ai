import { lazy, Suspense, useEffect, useRef, useState } from "react";
import {
  Activity,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Banknote,
  Building2,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  CircleCheck,
  CloudSun,
  Cpu,
  FlaskConical,
  LayoutDashboard,
  ListChecks,
  Menu,
  Network,
  PanelTop,
  Search,
  SlidersHorizontal,
  Sun,
  Wrench,
  X,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  campuses,
  date,
  format,
  routeNames,
  scenarios,
  type Asset,
  type Campus,
  type Page,
} from "./data";
import SolarMap from "./SolarMap";
import { Brand, Metrics, Panel, Status } from "./shared";
import type { ComponentProps } from "react";

const LazyChart = lazy(() => import("./Charts"));
function ProfileChart(props: ComponentProps<typeof LazyChart>) {
  return (
    <Suspense
      fallback={
        <div className="plot" role="status">
          Opening chart…
        </div>
      }
    >
      <LazyChart {...props} />
    </Suspense>
  );
}

const navLabels = {
  overview: "Overview",
  assets: "Assets",
  diagnostics: "Diagnostics",
  finance: "Savings",
  maintenance: "Work orders",
  architecture: "How it works",
};
const navIcons = {
  overview: LayoutDashboard,
  assets: PanelTop,
  diagnostics: Activity,
  finance: Banknote,
  maintenance: Wrench,
  architecture: Network,
};
function SmallLink({ page, label }: { page: string; label: string }) {
  return (
    <a className="text-link" href={"#/" + page}>
      {label}
      <ArrowRight size={15} />
    </a>
  );
}

function Overview({ campus }: { campus: Campus }) {
  return (
    <>
      <div className="metric-panel">
        <Metrics campus={campus} />
      </div>
      <SolarMap key={campus.id} campus={campus} />
      <Panel
        title="Generation profile"
        extra={<span className="quiet">06:00–18:00</span>}
      >
        <ProfileChart data={campus.profile} />
      </Panel>
      <details className="disclosure">
        <summary>Anomalies, maintenance and weather</summary>
        <div className="equal-grid">
          <Panel title="Recent anomalies">
            <div className="event-list">
              {campus.tasks.map((t) => {
                const a = campus.assets.find((a) => a.id === t.asset)!;
                const s = scenarios.find((s) => s.id === a.scenario)!;
                return (
                  <a key={a.id} href={"#/diagnostics/" + s.id + "/" + a.id}>
                    <Activity size={17} className="coral" />
                    <div>
                      <strong>{s.name} pattern</strong>
                      <small>
                        {a.id} / {s.timeline[0].replace("|", " — ")}
                      </small>
                    </div>
                    <ChevronRight size={14} />
                  </a>
                );
              })}
            </div>
          </Panel>
          <Panel title="Maintenance priorities">
            <div className="event-list">
              {campus.tasks.map((t) => (
                <a href={"#/maintenance/" + t.asset} key={t.asset}>
                  <Wrench size={17} className="amber" />
                  <div>
                    <strong>{t.title}</strong>
                    <small>
                      {t.asset} / {t.recoverable} kWh recoverable per day
                    </small>
                  </div>
                  <Status text={t.priority} />
                </a>
              ))}
            </div>
          </Panel>
        </div>
        <div className="weather">
          <CloudSun size={25} />
          <strong>Illustrative weather</strong>
          <span>{campus.weather}</span>
          <span>{campus.temp} °C</span>
          <span>Midday irradiance {campus.irradiance} W/m²</span>
        </div>
      </details>
    </>
  );
}

function AssetDrawer({ asset, close }: { asset: Asset; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={dialog}
      className="drawer"
      aria-labelledby="drawer-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
    >
      <motion.div
        className="drawer-inner"
        initial={reduce ? false : { x: 20, opacity: 0.65 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.18 }}
      >
        <div className="panel-heading">
          <span className="quiet">Illustrative asset detail</span>
          <button
            className="icon-button"
            aria-label="Close asset detail"
            onClick={close}
            autoFocus
          >
            <X size={19} />
          </button>
        </div>
        <h2 id="drawer-title">{asset.id}</h2>
        <p>{asset.location}</p>
        <Status text={asset.status} />
        <dl className="detail-list">
          <div>
            <dt>Expected daily generation</dt>
            <dd>{asset.expected} kWh</dd>
          </div>
          <div>
            <dt>Actual daily generation</dt>
            <dd>{asset.actual} kWh</dd>
          </div>
          <div>
            <dt>Deviation</dt>
            <dd>{asset.deviation}%</dd>
          </div>
        </dl>
        <ProfileChart data={asset.profile} />
        <a
          href={"#/diagnostics/" + asset.scenario + "/" + asset.id}
          className="btn btn-primary"
        >
          Inspect pattern <ArrowRight size={16} />
        </a>
      </motion.div>
    </dialog>
  );
}
function Assets({ campus, detail }: { campus: Campus; detail: string }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All statuses");
  const assets = campus.assets.filter(
    (a) =>
      (a.id + " " + a.location).toLowerCase().includes(query.toLowerCase()) &&
      (status === "All statuses" || a.status === status),
  );
  const selected = campus.assets.find((a) => a.id === detail);
  function close() {
    window.location.hash = "/assets";
    requestAnimationFrame(() =>
      document.getElementById("asset-" + detail)?.focus(),
    );
  }
  return (
    <>
      <Panel
        title="Inverter portfolio"
        extra={
          <span className="quiet">{campus.assets.length} fictional assets</span>
        }
      >
        <details className="filter-disclosure">
          <summary>
            Filter assets{query || status !== "All statuses" ? " (active)" : ""}
          </summary>
          <div className="filters">
            <label className="search">
              <Search size={16} />
              <input
                aria-label="Search assets"
                placeholder="Search ID or array"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
            <label className="select-control">
              <SlidersHorizontal size={15} />
              <select
                aria-label="Filter asset status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                {[
                  "All statuses",
                  ...new Set(campus.assets.map((a) => a.status)),
                ].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
          </div>
        </details>
        <div className="table-wrap asset-register">
          <table>
            <thead>
              <tr>
                {[
                  "Asset / array",
                  "Status",
                  "Expected",
                  "Actual",
                  "Deviation",
                  "",
                ].map((s, i) => (
                  <th key={i}>{s}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {assets.map((a) => (
                <tr key={a.id}>
                  <td>
                    <a
                      id={"asset-" + a.id}
                      className="asset-link"
                      href={"#/assets/" + a.id}
                    >
                      {a.id}
                    </a>
                    <small>{a.location}</small>
                  </td>
                  <td>
                    <Status text={a.status} />
                  </td>
                  <td>{a.expected} kWh</td>
                  <td>{a.actual} kWh</td>
                  <td>{a.deviation}%</td>
                  <td>
                    <a
                      className="icon-button"
                      href={"#/assets/" + a.id}
                      aria-label={"Inspect " + a.id}
                    >
                      <ChevronRight size={17} />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {assets.length === 0 && (
          <p role="status" className="empty">
            No matching assets.{" "}
            <button
              onClick={() => {
                setQuery("");
                setStatus("All statuses");
              }}
            >
              Clear filters
            </button>
          </p>
        )}
      </Panel>
      {selected && <AssetDrawer asset={selected} close={close} />}
    </>
  );
}
function Diagnostics({
  detail,
  campus,
  sourceAsset,
}: {
  detail: string;
  campus: Campus;
  sourceAsset: string;
}) {
  const s = scenarios.find((s) => s.id === detail) ?? scenarios[0];
  const exampleCampus = campus.assets.some((a) => a.scenario === s.id)
    ? campus
    : campuses[0];
  const asset =
    exampleCampus.assets.find(
      (a) => a.id === sourceAsset && a.scenario === s.id,
    ) ?? exampleCampus.assets.find((a) => a.scenario === s.id)!;
  return (
    <>
      <nav className="scenario-nav" aria-label="Demonstration scenarios">
        {scenarios.map((c) => (
          <a
            key={c.id}
            aria-current={s.id === c.id ? "true" : undefined}
            href={"#/diagnostics/" + c.id}
          >
            {c.name}
          </a>
        ))}
      </nav>
      <div className="scenario-intro">
        <div>
          <span className="quiet">
            Illustrative model output / {exampleCampus.name} / {asset.id}
          </span>
          <h2>{s.name}</h2>
          <p>{s.summary}</p>
        </div>
        <Status text={s.status} />
      </div>
      <div className="overview-grid diagnostic-main">
        <Panel title="Generation profile">
          <ProfileChart data={asset.profile} />
        </Panel>
        <Panel title="Suspected cause">
          <p>{s.cause}</p>
          <h3 className="subhead">Recommended inspection</h3>
          <p>{s.inspection}</p>
          {s.id !== "healthy" ? (
            <a className="btn btn-primary" href={"#/maintenance/" + asset.id}>
              Open work order <ArrowRight size={16} />
            </a>
          ) : (
            <SmallLink page={"assets/" + asset.id} label="View asset" />
          )}
        </Panel>
      </div>
      <details className="disclosure">
        <summary>Diagnostic evidence and timeline</summary>
        <div className="equal-grid">
          <Panel title="Performance residual">
            <ProfileChart data={asset.profile} residual />
            <p className="fine">
              Difference from expected output, as a percentage of expected
              generation.
            </p>
          </Panel>
          <Panel title="Supporting evidence">
            <ul className="evidence">
              {s.evidence.map((e) => (
                <li key={e}>
                  <CircleCheck size={17} />
                  {e}
                </li>
              ))}
            </ul>
          </Panel>
        </div>{" "}
        <Panel title="Anomaly timeline">
          <ol className="timeline">
            {s.timeline.map((e) => {
              const [time, event] = e.split("|");
              return (
                <li key={time}>
                  <time>{time}</time>
                  <strong>{event}</strong>
                </li>
              );
            })}
          </ol>
        </Panel>
      </details>
    </>
  );
}
function Finance({ campus: c }: { campus: Campus }) {
  return (
    <>
      <section className="finance-lead">
        <div>
          <span className="quiet">Estimated recoverable value</span>
          <h2>
            {format(c.saving)} <small>BDT/day</small>
          </h2>
          <p>
            Recovering {c.recoverable} kWh each operating day at an assumed
            tariff of {c.tariff} BDT/kWh.
          </p>
        </div>
        <div className="payback">
          <Banknote size={24} />
          <strong>{c.payback} days</strong>
          <span>Illustrative simple payback</span>
        </div>
      </section>
      <details className="disclosure">
        <summary>Loss breakdown and financial assumptions</summary>
        <div className="equal-grid">
          <Panel title="Energy loss breakdown">
            <div className="loss-total">
              <strong>{c.shortfall} kWh</strong>
              <span>Daily generation loss</span>
            </div>
            <div className="loss-bar" aria-hidden="true">
              <i style={{ width: c.recoverablePercent + "%" }} />
            </div>
            <dl className="breakdown">
              <div>
                <dt>Estimated recoverable</dt>
                <dd>{c.recoverable} kWh/day</dd>
              </div>
              <div>
                <dt>Residual loss after maintenance</dt>
                <dd>{c.remainingLoss} kWh/day</dd>
              </div>
            </dl>
          </Panel>
          <Panel title="Financial assumptions">
            <dl className="breakdown">
              <div>
                <dt>Gross daily loss</dt>
                <dd>{format(c.loss)} BDT</dd>
              </div>
              <div>
                <dt>Assumed electricity tariff</dt>
                <dd>{c.tariff} BDT/kWh</dd>
              </div>
              <div>
                <dt>One-time maintenance cost</dt>
                <dd>{format(c.cost)} BDT</dd>
              </div>
            </dl>
            <p className="fine">
              Each recovered kWh offsets one purchased kWh. Payback assumes
              constant daily recovery and excludes tax, financing and downtime.
            </p>
          </Panel>
        </div>
      </details>
      <Panel title="Maintenance prioritization">
        <p className="fine">
          Predefined inspection order by daily recoverable value.
        </p>
        <div className="saving-list">
          {c.tasks.map((t) => (
            <a key={t.asset} href={"#/maintenance/" + t.asset}>
              <div>
                <strong>{t.title}</strong>
                <small>
                  {t.asset} / {t.priority} priority
                </small>
              </div>
              <div>
                <strong>{format(t.saving)} BDT/day</strong>
                <small>{t.recoverable} kWh/day recoverable</small>
              </div>
              <div>
                <strong>{t.payback}-day payback</strong>
                <small>{format(t.cost)} BDT service cost</small>
              </div>
              <ChevronRight size={16} />
            </a>
          ))}
        </div>
      </Panel>
    </>
  );
}
function Maintenance({
  campus,
  detail,
  orders,
  update,
}: {
  campus: Campus;
  detail: string;
  orders: Record<string, string>;
  update: (id: string, value: string) => void;
}) {
  const [filter, setFilter] = useState("All states");
  const selected = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!detail) return;
    const frame = requestAnimationFrame(() => {
      selected.current?.focus({ preventScroll: true });
      selected.current?.scrollIntoView({ block: "start" });
    });
    return () => cancelAnimationFrame(frame);
  }, [detail]);
  const tasks = campus.tasks.filter(
    (t) => filter === "All states" || (orders[t.asset] ?? t.state) === filter,
  );
  return (
    <Panel
      title="Inspection queue"
      extra={
        <label className="select-control">
          <select
            aria-label="Filter work orders"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            {["All states", "Open", "Scheduled", "Complete"].map((i) => (
              <option key={i}>{i}</option>
            ))}
          </select>
        </label>
      }
    >
      <p className="fine">
        Illustrative work orders. State changes last for this session and reset
        on reload.
      </p>
      <div className="tasks">
        {tasks.map((t) => (
          <article
            ref={t.asset === detail ? selected : undefined}
            tabIndex={t.asset === detail ? -1 : undefined}
            aria-label={t.title}
            className={t.asset === detail ? "task selected" : "task"}
            key={t.asset}
          >
            <div className="task-main">
              <Status text={t.priority} />
              <h3>{t.title}</h3>
              <p>
                {
                  scenarios.find(
                    (s) =>
                      s.id ===
                      campus.assets.find((a) => a.id === t.asset)?.scenario,
                  )?.inspection
                }
              </p>
              <a href={"#/assets/" + t.asset} className="text-link">
                {t.asset}
                <ChevronRight size={14} />
              </a>
            </div>
            <div className="task-action">
              <strong>{t.recoverable} kWh/day</strong>
              <small>Estimated recovery</small>
              <label>
                Work order state
                <select
                  value={orders[t.asset] ?? t.state}
                  onChange={(e) => update(t.asset, e.target.value)}
                >
                  {["Open", "Scheduled", "Complete"].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
            </div>
          </article>
        ))}
      </div>
      {tasks.length === 0 && (
        <p className="empty" role="status">
          No work orders in this state.
        </p>
      )}
    </Panel>
  );
}
function Architecture() {
  const stages = [
    {
      icon: Sun,
      name: "Estimate expected generation",
      steps: [
        [
          "Generation and weather",
          "Align planned AC power observations with irradiance and module temperature.",
        ],
        [
          "Physics-informed baseline",
          "Describe how available sunlight and temperature set plausible output.",
        ],
        [
          "LightGBM estimation",
          "Use the physical baseline and weather features to estimate expected AC power.",
        ],
      ],
    },
    {
      icon: Cpu,
      name: "Diagnose and prioritize",
      steps: [
        [
          "Normalized residuals",
          "Express the gap between observed and expected power relative to the baseline.",
        ],
        [
          "Isolation Forest and temporal signatures",
          "Score unusual residuals and compare their timing with suspected dust, shade and trip patterns.",
        ],
        [
          "Financial decision support",
          "Translate recoverable energy into assumed savings and payback for human review.",
        ],
      ],
    },
  ];
  return (
    <>
      <div className="architecture-note">
        <FlaskConical size={22} />
        <p>
          <strong>Phase 1 is a presentation prototype.</strong> Every chart,
          prediction and recommendation comes from a predefined local scenario.
          The two stages below describe future research.
        </p>
      </div>
      <div className="pipeline">
        {stages.map(({ icon: Icon, name, steps }, i) => (
          <section className="pipeline-stage" key={name}>
            <div className="stage-title">
              <Icon size={25} />
              <span>Planned stage {i + 1}</span>
              <h2>{name}</h2>
            </div>
            <ol>
              {steps.map(([n, d]) => (
                <li key={n}>
                  <strong>{n}</strong>
                  <p>{d}</p>
                </li>
              ))}
            </ol>
            {i === 0 && <ArrowDown className="stage-arrow" size={19} />}
          </section>
        ))}
      </div>
      <Panel title="Research and review">
        <p>
          Proposed research dataset:{" "}
          <a href="https://www.kaggle.com/datasets/anikannal/solar-power-generation-data">
            Solar Power Generation Data by anikannal
          </a>
          . This prototype uses fictional campus fixtures only. A future pilot
          would require validated measurements and a qualified operator to
          review each proposed intervention.
        </p>
      </Panel>
    </>
  );
}

export default function Workspace({
  page,
  detail,
  sourceAsset,
  campus,
  setCampus,
  orders,
  update,
}: {
  page: Page;
  detail: string;
  sourceAsset: string;
  campus: Campus;
  setCampus: (id: string) => void;
  orders: Record<string, string>;
  update: (id: string, value: string) => void;
}) {
  const [menu, setMenu] = useState(false);
  const reduce = useReducedMotion();
  const main = useRef<HTMLElement>(null);
  useEffect(() => {
    main.current?.focus({ preventScroll: true });
  }, [page]);
  useEffect(() => setMenu(false), [page, detail]);
  const sitePage = page !== "architecture" && page !== "diagnostics";
  return (
    <div className="workspace">
      <header className="work-head">
        <Brand />
        <div>
          <span className="demo-tag">
            <FlaskConical size={15} />
            Static demo data
          </span>
          <button
            className="icon-button mobile-menu"
            aria-expanded={menu}
            aria-controls="site-nav"
            aria-label="Toggle workspace navigation"
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <aside id="site-nav" className={"side" + (menu ? " open" : "")}>
        <nav aria-label="Workspace navigation">
          {(Object.keys(routeNames) as Page[]).map((key) => {
            const Icon = navIcons[key];
            return (
              <a
                key={key}
                href={"#/" + key}
                aria-current={page === key ? "page" : undefined}
                onClick={() => setMenu(false)}
              >
                <Icon size={18} />
                {navLabels[key]}
              </a>
            );
          })}
        </nav>
        <a className="side-home" href="#/">
          <ArrowLeft size={16} /> Product overview
        </a>
      </aside>
      <main ref={main} className="work-main" id="main" tabIndex={-1}>
        <div className="work-content">
          <div className="work-title">
            <div>
              <h1>{routeNames[page]}</h1>
            </div>
            <div className="context-row">
              {sitePage && (
                <label className="campus">
                  <Building2 size={16} />
                  <select
                    aria-label="Demo campus"
                    value={campus.id}
                    onChange={(e) => {
                      setCampus(e.target.value);
                      if (detail) window.location.hash = "/" + page;
                    }}
                  >
                    {campuses.map((c) => (
                      <option value={c.id} key={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={14} />
                </label>
              )}
              {sitePage && (
                <span className="date">
                  <CalendarDays size={15} />
                  {date}
                </span>
              )}
            </div>
          </div>
          <motion.div
            className="page-panels"
            key={page}
            initial={reduce ? false : { opacity: 0.8, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.15 }}
          >
            {page === "overview" && <Overview campus={campus} />}
            {page === "assets" && (
              <Assets key={campus.id} campus={campus} detail={detail} />
            )}
            {page === "diagnostics" && (
              <Diagnostics
                detail={detail}
                campus={campus}
                sourceAsset={sourceAsset}
              />
            )}
            {page === "finance" && <Finance campus={campus} />}
            {page === "maintenance" && (
              <Maintenance
                key={campus.id}
                campus={campus}
                detail={detail}
                orders={orders}
                update={update}
              />
            )}
            {page === "architecture" && <Architecture />}
          </motion.div>
          <div className="work-foot">
            <ListChecks size={14} />
            Phase 1 prototype <span>/</span> BracU_O(n!)
          </div>
        </div>
      </main>
    </div>
  );
}
