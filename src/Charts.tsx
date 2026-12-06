import {
  Area,
  Bar,
  Cell,
  ReferenceLine,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useReducedMotion } from "motion/react";
import { RESIDUAL_THRESHOLD } from "./analysis";
import { format, type Point } from "./data";

type Sample = Point & {
  normalized?: number | null;
  projected?: number;
  anomaly?: boolean;
};
export default function ProfileChart({
  data,
  residual = false,
  projected = false,
}: {
  data: Sample[];
  residual?: boolean;
  projected?: boolean;
}) {
  const reduce = useReducedMotion();
  const title = residual ? "Normalized residual (%)" : "Hourly energy (kWh)";
  return (
    <div className="chart-block">
      <div className="chart-key">
        <span>{title}</span>
        {!residual && (
          <div>
            <span className="legend expected">Expected</span>
            <span className="legend actual">Actual</span>
            <span className="legend loss">Loss</span>
            {projected && (
              <span className="legend projected">After recovery</span>
            )}
          </div>
        )}
      </div>
      <div className={"plot" + (residual ? " short" : "")}>
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <ComposedChart
            data={data}
            margin={{ left: -12, right: 24, top: 12, bottom: 0 }}
            accessibilityLayer
            title={title}
          >
            <CartesianGrid
              vertical={false}
              stroke="var(--line)"
              strokeDasharray="3 5"
            />
            <XAxis
              dataKey="time"
              tick={{ fill: "var(--muted)", fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              minTickGap={18}
              tickMargin={10}
            />
            <YAxis
              tick={{ fill: "var(--muted)", fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              width={44}
              domain={residual ? [-100, 0] : [0, "auto"]}
            />
            <Tooltip
              cursor={{ stroke: "var(--muted)" }}
              content={({ active, payload }) => {
                const p = payload?.[0]?.payload as Sample | undefined;
                return active && p ? (
                  <div className="chart-tooltip">
                    <strong>{p.time} (UTC+6)</strong>
                    {residual ? (
                      <span>
                        Residual{" "}
                        {p.normalized == null
                          ? "unavailable"
                          : format(p.normalized) + "%"}
                      </span>
                    ) : (
                      <>
                        <span>Expected {format(p.expected)} kWh</span>
                        <span>Actual {format(p.actual)} kWh</span>
                        {p.projected != null && (
                          <span>Projected {format(p.projected)} kWh</span>
                        )}
                      </>
                    )}
                  </div>
                ) : null;
              }}
            />
            {residual ? (
              <>
                <ReferenceLine
                  y={RESIDUAL_THRESHOLD}
                  stroke="var(--orange-ink)"
                  strokeDasharray="5 3"
                />
                <Bar
                  dataKey="normalized"
                  fill="var(--critical)"
                  maxBarSize={23}
                  isAnimationActive={!reduce}
                  animationDuration={200}
                >
                  {data.map((p) => (
                    <Cell
                      key={p.time}
                      fill={
                        p.anomaly
                          ? "var(--critical)"
                          : (p.normalized ?? 0) <= RESIDUAL_THRESHOLD
                            ? "var(--orange-ink)"
                            : "var(--blue)"
                      }
                    />
                  ))}
                </Bar>
              </>
            ) : (
              <>
                <Area
                  dataKey="gap"
                  stroke="none"
                  fill="var(--solar)"
                  fillOpacity={0.27}
                  isAnimationActive={false}
                />
                <Line
                  dataKey="expected"
                  name="Expected"
                  stroke="var(--orange-ink)"
                  strokeDasharray="5 5"
                  dot={false}
                  strokeWidth={2}
                  isAnimationActive={!reduce}
                  animationDuration={250}
                />
                <Line
                  dataKey="actual"
                  name="Actual"
                  stroke="var(--blue)"
                  dot={false}
                  strokeWidth={3}
                  isAnimationActive={!reduce}
                  animationDuration={250}
                />
                {projected && (
                  <Line
                    dataKey="projected"
                    name="After recovery"
                    stroke="var(--healthy)"
                    strokeDasharray="3 2"
                    dot={false}
                    strokeWidth={3}
                    isAnimationActive={false}
                  />
                )}
              </>
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <details className="chart-data">
        <summary>View hourly values</summary>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Hour (UTC+6)</th>
                {residual ? (
                  <th>Residual (%)</th>
                ) : (
                  <>
                    <th>Expected (kWh)</th>
                    <th>Actual (kWh)</th>
                    {projected && <th>Projected (kWh)</th>}
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {data.map((p) => (
                <tr key={p.time}>
                  <td>{p.time}</td>
                  {residual ? (
                    <td>
                      {p.normalized == null
                        ? "Unavailable"
                        : format(p.normalized)}
                    </td>
                  ) : (
                    <>
                      <td>{format(p.expected)}</td>
                      <td>{format(p.actual)}</td>
                      {projected && <td>{format(p.projected ?? p.actual)}</td>}
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
