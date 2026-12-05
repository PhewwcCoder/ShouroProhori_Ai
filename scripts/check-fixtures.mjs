import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// Offline QA only. The browser receives literal JSON values.
const fixture = JSON.parse(
  readFileSync(new URL("../src/fixtures/portfolio.json", import.meta.url)),
);
const sum = (rows, key) => rows.reduce((total, row) => total + row[key], 0);
assert.equal(fixture.scenarios.length, 4);
for (const c of fixture.campuses) {
  for (const key of ["expected", "actual"]) {
    assert.equal(sum(c.assets, key), c[key]);
    assert.equal(sum(c.profile, key), c[key]);
    c.profile.forEach((p, i) =>
      assert.equal(
        sum(
          c.assets.map((a) => a.profile[i]),
          key,
        ),
        p[key],
      ),
    );
  }
  assert.equal(c.expected - c.actual, c.shortfall);
  assert.equal((c.shortfall / c.expected) * 100, c.percent);
  assert.equal(c.shortfall * c.tariff, c.loss);
  assert.equal(c.shortfall - c.recoverable, c.remainingLoss);
  assert.equal(
    Math.round((c.recoverable / c.shortfall) * 1000) / 10,
    c.recoverablePercent,
  );
  for (const a of c.assets) {
    assert.equal(a.dailyLoss, (a.expected - a.actual) * c.tariff);
    assert.ok(
      fixture.scenarios.some(
        (s) => s.id === a.scenario && s.status === a.status,
      ),
    );
    assert.equal(a.profile.length, 12);
    assert.equal(sum(a.profile, "expected"), a.expected);
    assert.equal(sum(a.profile, "actual"), a.actual);
    assert.equal(((a.actual - a.expected) / a.expected) * 100, a.deviation);
    a.profile.forEach((p) => {
      assert.deepEqual(p.gap, [p.actual, p.expected]);
      assert.equal(p.actual - p.expected, p.residual);
      assert.ok(
        Math.abs((p.residual / p.expected) * 100 - p.normalized) <= 0.051,
      );
    });
  }
  for (const t of c.tasks) {
    const a = c.assets.find((a) => a.id === t.asset);
    assert.ok(a && t.recoverable <= a.expected - a.actual);
    assert.equal(t.saving, t.recoverable * c.tariff);
    assert.equal(t.payback, t.cost / t.saving);
  }
  for (const key of ["recoverable", "saving", "cost"])
    assert.equal(sum(c.tasks, key), c[key]);
  assert.equal(c.payback, c.cost / c.saving);
  console.log(
    c.name + " — hourly, asset, energy and financial fixtures agree.",
  );
}
