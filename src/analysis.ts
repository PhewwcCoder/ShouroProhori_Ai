export const HOUR = 3_600_000;
export const RESIDUAL_THRESHOLD = -8;

/** DC nameplate in kWp, plane-of-array irradiance in W/m², module temperature in °C. */
export function physicsAC(
  capacityKW: number,
  irradianceWm2: number,
  moduleTempC: number,
  coefficient = -0.004,
  acLimitKW = capacityKW,
  efficiency = 0.96,
  systemLoss = 0.06,
) {
  if (
    ![
      capacityKW,
      irradianceWm2,
      moduleTempC,
      coefficient,
      acLimitKW,
      efficiency,
      systemLoss,
    ].every(Number.isFinite) ||
    capacityKW <= 0 ||
    irradianceWm2 < 0 ||
    acLimitKW <= 0 ||
    efficiency <= 0 ||
    efficiency > 1 ||
    systemLoss < 0 ||
    systemLoss >= 1
  )
    throw new Error("Check the physical inputs and equipment ratings.");
  const thermal = Math.max(0, 1 + coefficient * (moduleTempC - 25));
  return Math.min(
    acLimitKW,
    ((capacityKW * irradianceWm2) / 1000) *
      thermal *
      (1 - systemLoss) *
      efficiency,
  );
}

export type Sample = {
  timestamp: number;
  expected: number;
  actual: number;
  dc?: number;
  hours: number;
  capacityKW?: number;
};
export type DiagnosisKind = "healthy" | "dust" | "shade" | "fault" | "unknown";
type Interval = {
  start: number;
  end: number;
  count: number;
  minResidual: number;
};
const guidance = {
  healthy: [
    "Within threshold",
    "No sustained generation deficit in the eligible samples.",
    "Continue monitoring comparable daylight intervals.",
    "Small losses can fall below the detection threshold.",
  ],
  dust: [
    "Persistent loss",
    "Broad, sustained underperformance is compatible with soiling.",
    "Compare a representative clean module and inspect the cleaning record.",
    "Sensor bias, aging and uniform shade can produce a similar deficit.",
  ],
  shade: [
    "Localized loss",
    "A time-limited loss is compatible with temporary shading.",
    "Inspect obstructions during the flagged intervals and compare the same hours on other days.",
    "Curtailment or a localized weather mismatch can resemble shade. Recurrence needs repeated observations.",
  ],
  fault: [
    "Inverter interruption",
    "The sustained output drop is consistent with inverter underperformance.",
    "Have a qualified operator review the inverter event log and the AC and DC meter records.",
    "Grid curtailment, an outage or a metering fault can produce similar readings.",
  ],
  unknown: [
    "Inconclusive",
    "There is insufficient persistent daylight evidence for a fault hypothesis.",
    "Check data coverage and compare additional daylight intervals.",
    "A brief disturbance, low light or missing records can limit interpretation.",
  ],
} as const;

export function diagnose(input: Sample[]) {
  const samples = [...input].sort((a, b) => a.timestamp - b.timestamp);
  const intervals: Interval[] = [];
  let start = 0,
    length = 0,
    runHours = 0,
    minimum = 0;
  let expectedKWh = 0,
    actualKWh = 0,
    deficitKWh = 0,
    eligibleHours = 0;
  let previousEnd = -Infinity;
  const points = samples.map((s) => {
    if (
      ![s.timestamp, s.expected, s.actual, s.hours].every(Number.isFinite) ||
      s.hours <= 0 ||
      s.expected < 0 ||
      s.actual < 0 ||
      (s.dc !== undefined && (!Number.isFinite(s.dc) || s.dc < 0)) ||
      (s.capacityKW !== undefined &&
        (!Number.isFinite(s.capacityKW) || s.capacityKW <= 0)) ||
      s.timestamp < previousEnd - 1
    )
      throw new Error(
        "Expected valid, non-overlapping intervals for one inverter.",
      );
    previousEnd = s.timestamp + s.hours * HOUR;
    expectedKWh += s.expected * s.hours;
    actualKWh += s.actual * s.hours;
    const floor = Math.max(0.1, (s.capacityKW ?? 0) * 0.02);
    const normalized =
      s.expected >= floor ? (100 * (s.actual - s.expected)) / s.expected : null;
    if (normalized !== null) {
      deficitKWh += Math.max(0, s.expected - s.actual) * s.hours;
      eligibleHours += s.hours;
    }
    return {
      ...s,
      normalized,
      thresholdExceeded:
        normalized !== null && normalized <= RESIDUAL_THRESHOLD + 1e-9,
      anomaly: false,
    };
  });
  function finishRun() {
    if (length >= 2 && runHours >= 0.5) {
      const last = points[start + length - 1];
      intervals.push({
        start: points[start].timestamp,
        end: last.timestamp + last.hours * HOUR,
        count: length,
        minResidual: minimum,
      });
      for (let i = start; i < start + length; i++) points[i].anomaly = true;
    }
    length = 0;
    runHours = 0;
    minimum = 0;
  }
  points.forEach((p, i) => {
    const prev = points[i - 1];
    if (
      !p.thresholdExceeded ||
      (prev && Math.abs(p.timestamp - (prev.timestamp + prev.hours * HOUR)) > 1)
    )
      finishRun();
    if (p.thresholdExceeded) {
      if (!length) start = i;
      length++;
      runHours += p.hours;
      minimum = Math.min(minimum, p.normalized!);
    }
  });
  finishRun();
  const flagged = points.filter((p) => p.anomaly);
  const flaggedHours = flagged.reduce((n, p) => n + p.hours, 0);
  const latest = points.at(-1);
  const end = latest ? latest.timestamp + latest.hours * HOUR : 0;
  let weighted = 0,
    coverage = 0;
  const days = new Map<number, { residualHours: number; hours: number }>();
  for (const p of points) {
    if (p.normalized === null) continue;
    const overlap = Math.max(
      0,
      (p.timestamp + p.hours * HOUR - Math.max(end - 3 * HOUR, p.timestamp)) /
        HOUR,
    );
    weighted += overlap * p.normalized;
    coverage += overlap;
    // Calendar days follow the site's Bangladesh reporting timezone.
    const day = Math.floor((p.timestamp + 6 * HOUR) / (24 * HOUR));
    const entry = days.get(day) ?? { residualHours: 0, hours: 0 };
    entry.residualHours += p.hours * p.normalized;
    entry.hours += p.hours;
    days.set(day, entry);
  }
  let trend7d: number | null = null;
  if (latest) {
    const lastDay = Math.floor((latest.timestamp + 6 * HOUR) / (24 * HOUR));
    const week = Array.from({ length: 7 }, (_, i) => days.get(lastDay - 6 + i));
    if (week.every((day) => day !== undefined)) {
      trend7d =
        week.reduce(
          (total, day, i) =>
            total + ((i - 3) * day!.residualHours) / day!.hours,
          0,
        ) / 28;
    }
  }
  const features = {
    current: latest?.normalized ?? null,
    rolling3h: Math.abs(coverage - 3) < 0.00001 ? weighted / coverage : null,
    trend7d,
    conversion:
      latest &&
      latest.dc !== undefined &&
      latest.dc >= Math.max(0.1, (latest.capacityKW ?? 0) * 0.02)
        ? latest.actual / latest.dc
        : null,
  };
  let kind: DiagnosisKind = "healthy";
  if (
    !intervals.length &&
    (!eligibleHours || points.some((p) => p.thresholdExceeded))
  )
    kind = "unknown";
  if (flagged.length) {
    const lowConversion = flagged.some(
      (p) => p.dc !== undefined && p.dc > 0.1 && p.actual / p.dc < 0.8,
    );
    const interruption = flagged.some((p) => p.normalized! <= -85);
    if (lowConversion || interruption) kind = "fault";
    else if (flaggedHours >= eligibleHours * 0.55) kind = "dust";
    else kind = "shade";
  }
  const severity = !eligibleHours
    ? "Unavailable"
    : kind === "fault"
      ? "Critical"
      : kind === "healthy"
        ? "Normal"
        : "Review";
  const [status, cause, inspection, alternative] = guidance[kind];
  const evidence = [
    `${flagged.length} of ${points.length} intervals belong to a sustained deficit at or below ${RESIDUAL_THRESHOLD}%.`,
    `${eligibleHours.toFixed(2)} h meet the daylight baseline floor. ${deficitKWh.toFixed(2)} kWh of shortfall in eligible intervals.`,
  ];
  if (intervals.length)
    evidence.push(
      `Deepest sustained residual: ${intervals.reduce((v, p) => Math.min(v, p.minResidual), 0).toFixed(1)}%.`,
    );
  return {
    kind,
    status,
    severity,
    cause,
    inspection,
    alternative,
    evidence,
    intervals,
    features,
    deficitKWh,
    expectedKWh,
    actualKWh,
    points,
  };
}

export type Diagnosis = ReturnType<typeof diagnose>;
