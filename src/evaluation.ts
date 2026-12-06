import { diagnose, HOUR, physicsAC } from "./analysis.ts";

/** A deterministic synthetic instrument test. The data generator deliberately differs from the estimator. */
export function evaluate() {
  let state = 6197731;
  const random = () =>
    (state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 2 ** 32;
  const capacity = 20;
  const rows = Array.from({ length: 60 * 12 }, (_, i) => {
    const day = Math.floor(i / 12),
      hour = i % 12;
    const sun = Math.sin((Math.PI * (hour + 0.5)) / 12);
    const irradiance = (650 + 340 * random()) * sun;
    const temp = 26 + sun * 25 + 3 * Math.sin(day / 4);
    const physics = physicsAC(capacity, irradiance, temp);
    const actual = Math.max(0, physics * 0.945 + (random() - 0.5) * 0.28);
    return {
      day,
      hour,
      timestamp: Date.UTC(2026, 0, 1 + day, hour),
      irradiance,
      physics,
      actual,
    };
  });
  const train = rows.slice(0, 36 * 12),
    validation = rows.slice(36 * 12, 48 * 12),
    test = rows.slice(48 * 12);
  type Row = (typeof rows)[number];
  function coefficient(key: "irradiance" | "physics") {
    const numerator = train.reduce((sum, r) => sum + r[key] * r.actual, 0);
    const denominator = train.reduce((sum, r) => sum + r[key] ** 2, 0);
    return numerator / denominator;
  }
  const scale = coefficient("physics"),
    solarWeight = coefficient("irradiance");
  function metrics(split: Row[], predict: (r: Row) => number) {
    const mean = split.reduce((sum, r) => sum + r.actual, 0) / split.length;
    let absolute = 0,
      squared = 0,
      variance = 0;
    for (const r of split) {
      const error = predict(r) - r.actual;
      absolute += Math.abs(error);
      squared += error ** 2;
      variance += (r.actual - mean) ** 2;
    }
    const rmse = Math.sqrt(squared / split.length);
    return {
      mae: absolute / split.length,
      rmse,
      r2: 1 - squared / variance,
      nrmse: (100 * rmse) / capacity,
    };
  }
  const predictors = [
    { name: "Physics only", predict: (r: Row) => r.physics },
    {
      name: "Irradiance regression",
      predict: (r: Row) => r.irradiance * solarWeight,
    },
    { name: "Calibrated physics", predict: (r: Row) => r.physics * scale },
  ];
  const validationScores = predictors.map((p) =>
    metrics(validation, p.predict),
  );
  const winner = validationScores.reduce(
    (best, score, i) => (score.mae < validationScores[best].mae ? i : best),
    0,
  );
  const scores = predictors.map((p, i) => ({
    name: p.name,
    validation: validationScores[i],
    test: metrics(test, p.predict),
  }));
  let tp = 0,
    fp = 0,
    fn = 0,
    tn = 0;
  for (let d = 0; d < 12; d++) {
    // Only the synthetic measurement generator sees schedule and fault identity.
    const labels: boolean[] = [];
    const day = test.slice(d * 12, (d + 1) * 12).map((r) => {
      const group = d % 4,
        severity = [0.075, 0.2, 0.52][Math.floor(d / 4)];
      const active =
        group === 1 ||
        (group === 2 && r.hour >= 5 && r.hour < 8) ||
        (group === 3 && r.hour >= 4 && r.hour < 6);
      labels.push(active);
      const actual = active ? r.actual * (1 - severity) : r.actual;
      const dc = (group === 3 ? r.actual : actual) / 0.96;
      return {
        timestamp: r.timestamp,
        expected: predictors[winner].predict(r),
        actual,
        hours: 1,
        dc,
        capacityKW: capacity,
      };
    });
    diagnose(day).points.forEach((p, i) => {
      if (labels[i]) {
        if (p.anomaly) tp++;
        else fn++;
      } else {
        if (p.anomaly) fp++;
        else tn++;
      }
    });
  }
  const precision = tp + fp ? tp / (tp + fp) : 0,
    recall = tp + fn ? tp / (tp + fn) : 0;
  return {
    counts: [train.length, validation.length, test.length],
    selected: predictors[winner].name,
    scale,
    scores,
    detection: {
      tp,
      fp,
      fn,
      tn,
      precision,
      recall,
      f1:
        precision + recall
          ? (2 * precision * recall) / (precision + recall)
          : 0,
    },
    example: test
      .slice(-12)
      .map((r) => ({
        timestamp: r.timestamp,
        baseline: r.physics,
        corrected: r.physics * scale,
        actual: r.actual,
      })),
  };
}
