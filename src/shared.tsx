import type { ReactNode } from "react";
import { ArrowRight, Banknote, Sun, TrendingDown, Zap } from "lucide-react";
import { format, type Campus } from "./data";

export function Brand() {
  return (
    <a className="brand" href="#/" aria-label="ShouroProhori AI home">
      <img src="./mark.svg" width="33" height="37" alt="" />
      <span>
        ShouroProhori <b>AI</b>
      </span>
    </a>
  );
}

export function DemoLink() {
  return (
    <a className="btn btn-primary" href="#/overview">
      Launch Interactive Demo
      <ArrowRight size={17} />
    </a>
  );
}

export function Metrics({ campus, projected = false }: { campus: Campus; projected?: boolean }) {
  const entries = [
    {
      label: "Expected generation",
      value: campus.expected,
      unit: "kWh",
      icon: Sun,
      tone: "amber",
    },
    {
      label: projected ? "Projected generation" : "Actual generation",
      value: campus.actual,
      unit: "kWh",
      icon: Zap,
      tone: "mint",
    },
    {
      label: projected ? "Remaining shortfall" : "Energy shortfall",
      value: campus.shortfall,
      unit: "kWh",
      icon: TrendingDown,
      tone: "coral",
    },
    {
      label: "Cost of shortfall",
      value: campus.loss,
      unit: "BDT",
      icon: Banknote,
      tone: "amber",
    },
  ];
  return (
    <div className="metrics">
      {entries.map(({ label, value, unit, icon: Icon, tone }) => (
        <div className="metric" key={label}>
          <div className="metric-label">
            <Icon size={17} className={tone} />
            {label}
          </div>
          <p className="metric-value">
            {format(value)}
            <span>{unit}</span>
          </p>
        </div>
      ))}
    </div>
  );
}

export function Panel({
  title,
  extra,
  children,
}: {
  title: string;
  extra?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="panel">
      <div className="panel-heading">
        <h2>{title}</h2>
        {extra}
      </div>
      {children}
    </section>
  );
}
export function Status({ text }: { text: string }) {
  const tone = ["Inspect first", "High", "Critical", "Inverter interruption"].includes(text)
    ? "coral"
    : ["Review", "Watch", "Medium", "Unavailable", "Persistent loss", "Localized loss", "Inconclusive"].includes(text)
      ? "amber"
      : "mint";
  return (
    <span
      className={"status " + tone + (text === "On target" ? " healthy" : "")}
    >
      {text}
    </span>
  );
}
