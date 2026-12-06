import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Banknote,
  Building2,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  CloudSun,
  Database,
  FlaskConical,
  LayoutDashboard,
  ListChecks,
  Menu,
  Network,
  PanelTop,
  Search,
  SlidersHorizontal,
  Wrench,
  X,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  campuses,
  date,
  format,
  routeNames,
  type Campus,
  type Page,
} from "./data";
import {
  deriveCampus,
  defaultFinance,
  type FinanceSettings,
  type SimAsset,
  type SimCampus,
} from "./simulation";
import type { Session } from "./session";
import SolarMap from "./SolarMap";
import { Brand, Metrics, Panel, Status } from "./shared";
import type { ComponentProps } from "react";
import "./workspace.css";
const Diagnostics = lazy(() => import("./Diagnostics"));
const Finance = lazy(() => import("./Finance"));
const Architecture = lazy(() => import("./Architecture"));
const CsvAnalyzer = lazy(() => import("./CsvAnalyzer"));
const WorkOrders = lazy(() => import("./WorkOrders"));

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

const destinations = [
  "overview",
  "assets",
  "diagnostics",
  "finance",
  "maintenance",
  "architecture",
  "datasets",
] as const;
const navIcons = {
  overview: LayoutDashboard,
  datasets: Database,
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

function Overview({
  campus,
  asset,
  select,
  configure,
}: {
  campus: SimCampus;
  asset: SimAsset;
  select: (id: string) => void;
  configure: (next: FinanceSettings) => void;
}) {
  const weather = asset.conditions[6];
  const affected = campus.assets.filter(
    (a) => a.projectedDiagnosis.intervals.length > 0,
  );
  const priority = campus.tasks.find((task) =>
    affected.some((a) => a.id === task.asset),
  );
  const projected = campus.assets.some((a) => a.edit.recovery !== undefined);
  const profile = campus.profile.map((p, i) => ({
    ...p,
    actual: campus.assets.reduce(
      (sum, a) => sum + a.beforeProfile[i].actual,
      0,
    ),
    projected: p.actual,
  }));
  return (
    <>
      <div className="metric-panel">
        <Metrics campus={campus} projected={projected} />
      </div>
      <section className="shift-summary">
        <div>
          <h2>
            {affected.length} of {campus.assets.length} inverters flagged
          </h2>
          <p>
            {priority
              ? "First inspection: " + priority.asset + " · " + priority.title
              : "No sustained anomaly needs inspection."}
          </p>
        </div>
        <SmallLink page="maintenance" label="Review inspection queue" />
      </section>
      <SolarMap
        key={campus.id}
        campus={campus}
        selectedId={asset.id}
        onSelect={select}
      />
      <div className="overview-analysis">
        <Panel title="Expected vs. actual generation">
          <ProfileChart
            data={profile.map((p) => ({ ...p, gap: [p.actual, p.expected] }))}
            projected={projected}
          />
          <p className="fine">
            Hourly AC energy · 06:00–18:00 Bangladesh time · synthetic replay.
          </p>
        </Panel>
        <Panel title="Weather conditions" extra={<CloudSun size={22} />}>
          <label className="weather-control">
            Weather scenario
            <select
              aria-label="Weather scenario"
              value={campus.settings.cloudier ? "cloud" : "original"}
              onChange={(e) =>
                configure({
                  ...campus.settings,
                  cloudier: e.target.value === "cloud",
                })
              }
            >
              <option value="original">Site replay</option>
              <option value="cloud">Cloudy sky</option>
            </select>
          </label>
          <dl className="weather-readings">
            {[
              ["Irradiance", format(weather.irradiance) + " W/m²"],
              ["Module temperature", format(weather.moduleTemp) + " °C"],
              ["Cloud cover", format(weather.cloudCover) + "%"],
              ["Wind speed", format(weather.windSpeed) + " m/s"],
            ].map(([n, v]) => (
              <div key={n}>
                <dt>{n}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <p className="fine">
            Simulated noon weather. Irradiance and module temperature set the
            injected profile’s baseline. Cloud cover and wind provide context.
          </p>
        </Panel>
      </div>

    </>
  );
}

function AssetDrawer({ asset, close }: { asset: SimAsset; close: () => void }) {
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
          <span className="quiet">Inverter telemetry</span>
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
            <dd>{format(asset.expected)} kWh</dd>
          </div>
          <div>
            <dt>{asset.recovered ? "Projected" : "Actual"} daily generation</dt>
            <dd>{format(asset.actual)} kWh</dd>
          </div>
          <div>
            <dt>Deviation</dt>
            <dd>{format(asset.deviation)}%</dd>
          </div>
        </dl>
        <p>{asset.diagnosis.cause}</p>
        <ProfileChart
          data={asset.beforeProfile.map((p, i) => ({
            ...p,
            projected: asset.profile[i].actual,
          }))}
          projected={asset.edit.recovery !== undefined}
        />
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
function Assets({
  campus,
  detail,
  activeId,
}: {
  campus: SimCampus;
  detail: string;
  activeId: string;
}) {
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
                  campus.recovered ? "Output incl. projections" : "Actual",
                  "Deviation",
                  "Finding",
                  "",
                ].map((s, i) => (
                  <th key={i}>{s}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {assets.map((a) => (
                <tr
                  key={a.id}
                  className={
                    a.id === activeId ? "selected-inverter" : undefined
                  }
                >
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
                  <td>{format(a.expected)} kWh</td>
                  <td>{format(a.actual)} kWh</td>
                  <td>{format(a.deviation)}%</td>
                  <td>{a.diagnosis.status}</td>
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
export default function Workspace({
  page,
  detail,
  sourceAsset,
  campus: fixture,
  setCampus,
  session,
}: {
  page: Page;
  detail: string;
  sourceAsset: string;
  campus: Campus;
  setCampus: (id: string) => void;
  session: Session;
}) {
  const settings = session.settings[fixture.id] ?? defaultFinance;
  const campus = useMemo(
    () => deriveCampus(fixture, session.edits, settings),
    [fixture, session.edits, settings],
  );
  const linkedId =
    page === "diagnostics"
      ? sourceAsset || fixture.assets.find((a) => a.scenario === detail)?.id
      : page === "assets" || page === "maintenance"
        ? detail
        : undefined;
  const activeId = linkedId || session.selected[fixture.id];
  const asset =
    campus.assets.find((a) => a.id === activeId) ?? campus.assets[0];
  // A deep link selects the same inverter when the operator returns to the twin.
  useEffect(() => {
    if (
      linkedId &&
      fixture.assets.some((a) => a.id === linkedId) &&
      session.selected[fixture.id] !== linkedId
    )
      session.select(fixture.id, linkedId);
  }, [fixture, linkedId, session]);
  function selectAsset(id: string) {
    session.select(fixture.id, id);
    if (page === "diagnostics" && detail)
      window.location.hash = "/diagnostics/asset/" + id;
  }
  const [menu, setMenu] = useState(false);
  const reduce = useReducedMotion();
  const main = useRef<HTMLElement>(null);
  useEffect(() => {
    main.current?.focus({ preventScroll: true });
  }, [page]);
  useEffect(() => setMenu(false), [page, detail]);
  const sitePage = page !== "architecture" && page !== "datasets";
  return (
    <div className="workspace">
      <header className="work-head">
        <Brand />
        <div>
          <span className="demo-tag">
            <FlaskConical size={15} />
            {page === "datasets"
              ? "Local file analysis"
              : "Demonstration workspace"}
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
          {destinations.map((key) => {
            const Icon = navIcons[key];
            return (
              <a
                key={key}
                href={"#/" + key}
                aria-current={page === key ? "page" : undefined}
                onClick={() => setMenu(false)}
              >
                <Icon size={18} />
                {routeNames[key]}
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
            {page === "overview" && (
              <Overview
                campus={campus}
                asset={asset}
                select={selectAsset}
                configure={(next) => session.configure(fixture.id, next)}
              />
            )}
            {page === "assets" && (
              <Assets
                key={campus.id}
                campus={campus}
                detail={detail}
                activeId={asset.id}
              />
            )}
            {page === "diagnostics" && (
              <Diagnostics
                campus={campus}
                asset={asset}
                select={selectAsset}
                edit={(patch) => session.edit(asset.id, patch)}
              />
            )}
            {page === "finance" && (
              <>
                <Finance
                  campus={campus}
                  assetId={asset.id}
                  selectAsset={selectAsset}
                  setSettings={(next) => session.configure(fixture.id, next)}
                  setCost={(id, cost) => session.edit(id, { cost })}
                />
                <SmallLink page="maintenance" label="Manage work orders" />
              </>
            )}
            {page === "maintenance" && (
              <WorkOrders
                key={campus.id}
                campus={campus}
                detail={detail}
                orders={session.orders}
                save={session.saveOrder}
              />
            )}
            {page === "architecture" && <Architecture />}
            {page === "datasets" && (
              <CsvAnalyzer
                tariff={
                  (settings.tariff * settings.selfUse) / 100 +
                  settings.exportTariff * (1 - settings.selfUse / 100)
                }
              />
            )}
          </motion.div>
          <div className="work-foot">
            <ListChecks size={14} />
            Solar intelligence workspace <span>/</span> BracU_O(n!)
          </div>
        </div>
      </main>
    </div>
  );
}
