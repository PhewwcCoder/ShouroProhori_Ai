import { diagnose, physicsAC } from "./analysis.ts";
import type { Asset, Campus } from "./data";

export type FaultType = "healthy" | "dust" | "shade" | "fault";
export type Injection = {
  type: FaultType;
  severity: number;
  startHour: number;
  duration: number;
};
export type AssetEdit = {
  injection?: Injection;
  recovery?: number;
  cost?: number;
};
export const defaultFinance = {
  tariff: 10,
  exportTariff: 0,
  selfUse: 100,
  recovery: (100 * 5) / 6,
  emissionFactor: 0.5,
  days: 365,
  cloudier: false,
};
export type FinanceSettings = typeof defaultFinance;

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
const rounded = (n: number) => Math.round(n * 1e6) / 1e6;
const percent = (value: number) => Math.min(100, Math.max(0, value)) / 100;
export const energyValue = (s: FinanceSettings) =>
  s.tariff * percent(s.selfUse) + s.exportTariff * (1 - percent(s.selfUse));

export function projectImpact(
  expected: number,
  before: number,
  recovery: number,
  cost: number,
  settings: FinanceSettings,
) {
  const days = settings.days;
  const deficit = Math.max(0, expected - before);
  const dailyRecovery = Math.min(deficit, Math.max(0, recovery));
  const dailySaving = dailyRecovery * energyValue(settings);
  return {
    deficit,
    dailyRecovery,
    dailySaving,
    periodDeficit: deficit * days,
    periodRecovery: dailyRecovery * days,
    gross: dailySaving * days,
    net: dailySaving * days - cost,
    cost,
    days,
    paybackDays: dailySaving > 0 ? cost / dailySaving : null,
    avoidedKg: dailyRecovery * days * settings.emissionFactor,
    improvement: before > 0 ? (100 * dailyRecovery) / before : null,
  };
}

const start = Date.parse("2026-12-05T06:00:00+06:00");
const taskTitles: Record<ReturnType<typeof diagnose>["kind"], string> = {
  healthy: "Review the measurement interval",
  unknown: "Investigate unexplained shortfall",
  dust: "Inspect and clean module faces",
  shade: "Survey shading obstructions",
  fault: "Review inverter trip log",
};
const taskCosts = {
  healthy: 500,
  unknown: 500,
  dust: 600,
  shade: 1200,
  fault: 1800,
};
function makePoint(time: string, predicted: number, measured: number) {
  const expected = rounded(predicted),
    actual = rounded(measured);
  const residual = rounded(actual - expected);
  return {
    time,
    expected,
    actual,
    residual,
    gap: [actual, expected],
    normalized: expected > 0 ? rounded((100 * residual) / expected) : 0,
  };
}

function deriveAsset(
  campus: Campus,
  asset: Asset,
  edit: AssetEdit,
  settings: FinanceSettings,
) {
  const injection = edit.injection;
  const peakPower = Math.max(...asset.profile.map((p) => p.expected));
  const peakModuleTemp = campus.temp + campus.irradiance * 0.025;
  // Illustrative DC nameplate chosen so the healthy synthetic noon anchor matches the replay.
  const capacity = peakPower / physicsAC(1, campus.irradiance, peakModuleTemp);
  const irradianceScale = settings.cloudier ? 0.55 : 1;
  const conditions = asset.profile.map((p) => {
    const irradiance =
      (campus.irradiance * irradianceScale * p.expected) / peakPower;
    return {
      irradiance,
      moduleTemp: campus.temp + irradiance * 0.025,
      cloudCover: settings.cloudier ? 75 : campus.id === "delta" ? 15 : 32,
      windSpeed: settings.cloudier ? 3.8 : 2.4,
    };
  });
  const measurements = asset.profile.map((p, index) => {
    const hour = index + 6;
    const weather = conditions[index];
    const expected =
      injection || settings.cloudier
        ? physicsAC(capacity, weather.irradiance, weather.moduleTemp)
        : p.expected;
    // Replays carry their original observed performance ratios even when weather is changed.
    let actual = (expected * p.actual) / p.expected;
    let dc: number | undefined;
    if (injection) {
      const active =
        hour >= injection.startHour &&
        hour < injection.startHour + injection.duration;
      const loss =
        active && injection.type !== "healthy"
          ? percent(injection.severity)
          : 0;
      // A moving shadow deepens toward the middle of the selected interval.
      const phase =
        (hour - injection.startHour + 0.5) / Math.max(1, injection.duration);
      const attenuation =
        injection.type === "shade"
          ? 0.55 + 0.45 * Math.sin(Math.PI * phase)
          : 1;
      actual = expected * (1 - loss * attenuation);
      dc = (injection.type === "fault" ? expected : actual) / 0.96;
    }
    return {
      timestamp: start + index * 3600000,
      hours: 1,
      capacityKW: capacity,
      expected,
      actual,
      dc,
    };
  });
  const diagnosis = diagnose(measurements);
  const beforeProfile = measurements.map((p, i) =>
    makePoint(asset.profile[i].time, p.expected, p.actual),
  );
  const projectedMeasurements = measurements.map((p) => {
    const actual =
      p.actual +
      Math.max(0, p.expected - p.actual) * percent(edit.recovery ?? 0);
    // Project a proportionate restoration of upstream/DC or conversion losses.
    const dc =
      p.dc === undefined
        ? undefined
        : p.dc + (p.expected / 0.96 - p.dc) * percent(edit.recovery ?? 0);
    return { ...p, actual, dc };
  });
  const projectedDiagnosis = edit.recovery
    ? diagnose(projectedMeasurements)
    : diagnosis;
  const profile = projectedMeasurements.map((p, i) =>
    makePoint(asset.profile[i].time, p.expected, p.actual),
  );
  const expected = rounded(sum(profile.map((p) => p.expected)));
  const actual = rounded(sum(profile.map((p) => p.actual)));
  const beforeActual = rounded(sum(beforeProfile.map((p) => p.actual)));
  const deficit = rounded(
    sum(beforeProfile.map((p) => Math.max(0, p.expected - p.actual))),
  );
  const recovered = rounded(actual - beforeActual);
  const estimate =
    diagnosis.intervals.length || recovered > 0
      ? rounded(deficit * percent(edit.recovery ?? settings.recovery))
      : 0;
  const kind = projectedDiagnosis.kind;
  const status =
    recovered > 0 && kind === "healthy"
      ? "Projected recovery"
      : projectedDiagnosis.status;
  return {
    ...asset,
    expected,
    actual,
    beforeActual,
    deficit,
    recovered,
    estimate,
    profile,
    beforeProfile,
    deviation:
      expected > 0 ? rounded((100 * (actual - expected)) / expected) : 0,
    dailyLoss: rounded(Math.max(0, expected - actual) * energyValue(settings)),
    status,
    scenario: kind,
    diagnosis,
    projectedDiagnosis,
    conditions,
    capacity,
    edit,
  };
}
export type SimAsset = ReturnType<typeof deriveAsset>;

export function deriveCampus(
  campus: Campus,
  edits: Record<string, AssetEdit> = {},
  settings: FinanceSettings = defaultFinance,
) {
  const assets = campus.assets.map((a) =>
    deriveAsset(campus, a, edits[a.id] ?? {}, settings),
  );
  const tasks = assets
    .filter((a) => a.diagnosis.intervals.length > 0 || a.recovered > 0)
    .map((a) => {
      const kind = a.diagnosis.kind;
      const original = campus.tasks.find((t) => t.asset === a.id);
      const priority =
        a.diagnosis.severity === "Critical" || kind === "fault"
          ? "High"
          : kind === "dust"
            ? "Routine"
            : "Medium";
      const cost =
        a.edit.cost ??
        (original && !a.edit.injection ? original.cost : taskCosts[kind]);
      const impact = projectImpact(
        a.expected,
        a.beforeActual,
        a.estimate,
        cost,
        settings,
      );
      return {
        asset: a.id,
        title: taskTitles[kind],
        priority,
        cost,
        recoverable: a.estimate,
        saving: rounded(impact.dailySaving),
        payback: impact.paybackDays ?? Infinity,
        paybackDays: impact.paybackDays,
        state: original?.state ?? "Open",
        cause: a.diagnosis.cause,
        inspection: a.diagnosis.inspection,
        evidence: a.diagnosis.evidence,
      };
    })
    .sort(
      (a, b) =>
        Number(b.priority === "High") - Number(a.priority === "High") ||
        a.payback - b.payback ||
        b.saving - a.saving ||
        a.asset.localeCompare(b.asset),
    );
  const profile = campus.profile.map((p, i) =>
    makePoint(
      p.time,
      sum(assets.map((a) => a.profile[i].expected)),
      sum(assets.map((a) => a.profile[i].actual)),
    ),
  );
  const expected = rounded(sum(assets.map((a) => a.expected)));
  const actual = rounded(sum(assets.map((a) => a.actual)));
  const beforeActual = rounded(sum(assets.map((a) => a.beforeActual)));
  const shortfall = rounded(Math.max(0, expected - actual));
  const recoverable = rounded(sum(assets.map((a) => a.estimate)));
  const saving = rounded(sum(tasks.map((t) => t.saving)));
  const cost = sum(tasks.map((t) => t.cost));
  return {
    ...campus,
    settings,
    assets,
    tasks,
    profile,
    expected,
    actual,
    beforeActual,
    shortfall,
    tariff: settings.tariff,
    irradiance: Math.round(
      Math.max(...assets[0].conditions.map((c) => c.irradiance)),
    ),
    weather: settings.cloudier ? "Cloudy sky" : campus.weather,
    recovered: rounded(actual - beforeActual),
    recoverable,
    saving,
    cost,
    loss: rounded(shortfall * energyValue(settings)),
    percent: expected ? rounded((100 * shortfall) / expected) : 0,
    remainingLoss: rounded(Math.max(0, expected - beforeActual - recoverable)),
    recoverablePercent:
      expected > beforeActual
        ? rounded((100 * recoverable) / (expected - beforeActual))
        : 0,
    payback: saving > 0 ? cost / saving : Infinity,
  };
}
export type SimCampus = ReturnType<typeof deriveCampus>;
export type SimTask = SimCampus["tasks"][number];
