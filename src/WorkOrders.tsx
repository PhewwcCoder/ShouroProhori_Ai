import { useEffect, useRef, useState } from "react";
import { ArrowRight, ClipboardList } from "lucide-react";
import type { Order, Orders } from "./session";
import { format } from "./data";
import type { SimCampus } from "./simulation";
import { Status } from "./shared";

const states = [
  "Open",
  "Scheduled",
  "In progress",
  "Verification required",
  "Resolved",
] as const;
export default function WorkOrders({
  campus,
  detail,
  orders,
  save,
}: {
  campus: SimCampus;
  detail: string;
  orders: Orders;
  save: (order: Order) => void;
}) {
  const [filter, setFilter] = useState("All states");
  const [priority, setPriority] = useState("All priorities");
  const [notice, setNotice] = useState("");
  const selected = useRef<HTMLElement>(null);
  const suggestions = campus.tasks.filter((t) => !orders[t.asset]);
  const rank = (level: string) =>
    level === "High" ? 0 : level === "Medium" ? 1 : 2;
  const queue = Object.values(orders)
    .filter(
      (o) =>
        o.site === campus.id &&
        (filter === "All states" || filter === o.state) &&
        (priority === "All priorities" || priority === o.priority),
    )
    .sort(
      (a, b) =>
        rank(a.priority) - rank(b.priority) ||
        a.cost / (a.recoverable || 0.0001) - b.cost / (b.recoverable || 0.0001),
    );
  useEffect(() => {
    selected.current?.focus({ preventScroll: true });
    selected.current?.scrollIntoView({ block: "nearest" });
  }, [detail]);
  return (
    <>
      {suggestions.length > 0 && (
        <section className="panel">
          <div className="panel-heading">
            <h2>New inspection recommendations</h2>
            <ClipboardList size={19} />
          </div>
          {suggestions.map((t) => {
            const asset = campus.assets.find((a) => a.id === t.asset)!;
            return (
              <div className="recommendation" key={t.asset}>
                <div>
                  <strong>
                    {t.asset} · {t.title}
                  </strong>
                  <p>{asset.diagnosis.cause}</p>
                </div>
                <button
                  className="btn subtle"
                  onClick={() => {
                    save({
                      ...t,
                      site: campus.id,
                      cause: asset.diagnosis.cause,
                      inspection: asset.diagnosis.inspection,
                      state: "Open",
                    });
                    setFilter("All states");
                    setPriority("All priorities");
                    setNotice("Created work order for " + t.asset + ".");
                  }}
                >
                  Create work order
                </button>
              </div>
            );
          })}
        </section>
      )}
      <section className="panel">
        <div className="section-tools">
          <h2>Inspection queue</h2>
          <div className="lab-actions">
            <label>
              Priority{" "}
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                {["All priorities", "High", "Medium", "Routine"].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <label>
              Status{" "}
              <select
                aria-label="Filter work orders"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                {["All states", ...states].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
          </div>
        </div>
        <p className="fine">
          Demo work orders retain their original scope for this session.
          Operator status changes and simulated recovery are independent.
        </p>
        {notice && <p role="status">{notice}</p>}
        <div className="tasks">
          {queue.map((o) => (
            <article
              key={o.asset}
              ref={o.asset === detail ? selected : undefined}
              tabIndex={o.asset === detail ? -1 : undefined}
              className={"task" + (o.asset === detail ? " selected" : "")}
              aria-label={o.title}
            >
              <div className="task-main">
                <Status text={o.priority} />
                <h3>{o.title}</h3>
                <p>{o.inspection}</p>
                <details>
                  <summary>Inspection basis and cost</summary>
                  <p>{o.cause}</p>
                  <p>
                    {format(o.cost)} BDT estimated cost ·{" "}
                    {format(o.recoverable)} kWh/day estimated at order creation.
                  </p>
                </details>
                <a
                  href={"#/diagnostics/asset/" + o.asset}
                  className="text-link"
                >
                  {o.asset} diagnostics <ArrowRight size={14} />
                </a>
              </div>
              <div className="task-action">
                <label>
                  Work order state
                  <select
                    aria-label="Work order state" value={o.state}
                    onChange={(e) => save({ ...o, state: e.target.value })}
                  >
                    {states.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </label>
                {(o.state === "Resolved" ||
                  o.state === "Verification required") && (
                  <small>
                    Field verification pending. Attach comparable post-service
                    readings in the dataset analyzer for review.
                  </small>
                )}
              </div>
            </article>
          ))}
        </div>
        {!queue.length && (
          <p className="empty" role="status">
            No work orders match these filters.
          </p>
        )}
      </section>
    </>
  );
}
