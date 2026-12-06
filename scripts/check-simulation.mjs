import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  deriveCampus,
  defaultFinance,
  projectImpact,
} from "../src/simulation.ts";

const fixtures = JSON.parse(
  readFileSync(new URL("../src/fixtures/portfolio.json", import.meta.url)),
);
const [delta, river] = fixtures.campuses;
const close = (a, b) =>
  assert.ok(Math.abs(a - b) < 1e-4, `${a} differs from ${b}`);
const simulate = (
  type,
  startHour,
  duration,
  severity = 45,
  recovery,
  settings = defaultFinance,
) => {
  const injection = { type, startHour, duration, severity };
  return deriveCampus(delta, { "DL-01": { injection, recovery } }, settings);
};
for (const fixture of [delta, river]) {
  const site = deriveCampus(fixture);
  for (const key of [
    "actual",
    "expected",
    "shortfall",
    "saving",
    "cost",
    "payback",
  ])
    close(site[key], fixture[key]);
  assert.deepEqual(
    site.assets.map((a) => a.scenario),
    fixture.assets.map((a) => a.scenario),
  );
  assert.deepEqual(
    site.assets.map((a) => a.recovered),
    fixture.assets.map(() => 0),
  );
  for (const task of site.tasks)
    assert.ok(task.evidence.length && task.inspection);
  assert.deepEqual(
    site.assets[0].beforeProfile.map((p) => p.actual),
    fixture.assets[0].profile.map((p) => p.actual),
  );
}
for (const [kind, start, duration] of [
  ["healthy", 6, 12],
  ["dust", 6, 12],
  ["shade", 11, 4],
  ["fault", 11, 3],
]) {
  const before = simulate(kind, start, duration);
  const after = simulate(kind, start, duration, 45, 65);
  const raw = before.assets[0],
    projected = after.assets[0];
  assert.equal(raw.diagnosis.kind, kind);
  close(raw.beforeActual, raw.actual);
  close(projected.recovered, raw.deficit * 0.65);
  close(after.actual - before.actual, projected.recovered);
  close(after.shortfall + projected.recovered, before.shortfall);
  close(
    after.profile.reduce((n, p) => n + p.actual, 0),
    after.actual,
  );
  assert.deepEqual(projected.diagnosis, raw.diagnosis);
  assert.deepEqual(after.assets.slice(1), before.assets.slice(1));
  assert.deepEqual(
    deriveCampus(delta).assets[0].profile.map((p) => p.actual),
    delta.assets[0].profile.map((p) => p.actual),
  );
}
assert.equal(simulate("fault", 11, 1, 100).assets[0].diagnosis.kind, "unknown");
assert.equal(simulate("shade", 11, 4, 0).assets[0].diagnosis.kind, "healthy");
const normal = simulate("healthy", 6, 12).assets[0];
const cloudy = simulate("healthy", 6, 12, 0, undefined, {
  ...defaultFinance,
  cloudier: true,
}).assets[0];
assert.ok(
  cloudy.expected < normal.expected &&
    cloudy.conditions[6].irradiance < normal.conditions[6].irradiance,
);
assert.equal(cloudy.diagnosis.kind, "healthy");
assert.equal(cloudy.deficit, 0);
const fullyRecovered = simulate("fault", 11, 3, 95, 100).assets[0];
assert.equal(fullyRecovered.diagnosis.kind, "fault");
assert.equal(fullyRecovered.projectedDiagnosis.kind, "healthy");
assert.equal(fullyRecovered.actual, fullyRecovered.expected);
const split = { ...defaultFinance, selfUse: 75, exportTariff: 2, days: 30 };
const projection = projectImpact(100, 80, 15, 700, split);
close(projection.gross, 3600);
close(projection.net, 2900);
close(projection.paybackDays, 700 / 120);
close(projection.avoidedKg, 225);
const noSaving = projectImpact(100, 80, 15, 700, {
  ...split,
  tariff: 0,
  exportTariff: 0,
});
assert.equal(noSaving.paybackDays, null);
assert.equal(noSaving.net, -700);
assert.equal(projectImpact(100, 0, 100, 180, split).improvement, null);
const ledger = deriveCampus(delta, {
  "DL-04": { cost: 1000000 },
  "DL-03": { cost: 0 },
});
assert.equal(ledger.tasks[0].asset, "DL-04");
assert.equal(ledger.tasks[1].asset, "DL-03");
assert.equal(ledger.tasks[1].paybackDays, 0);
console.log(
  "Both replays, four blinded scenarios, weather, recovery/reset, ROI and financial edge cases passed.",
);
