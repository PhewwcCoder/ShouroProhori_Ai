import assert from "node:assert/strict";
import { physicsAC, diagnose } from "../src/analysis.ts";
import { analyzeCSV, sampleCSV, reportCSV } from "../src/telemetry.ts";
assert.equal(physicsAC(20, 0, 30), 0);
assert.equal(physicsAC(20, 1000, 25, -0.004, 10), 10);
assert.throws(() => physicsAC(0, 1000, 25));
const night = { timestamp: 0, hours: 1, expected: 0, actual: 0 };
assert.equal(diagnose([night]).features.current, null);
const deficit = { ...night, expected: 10, actual: 5, hours: 0.5 };
assert.equal(diagnose([deficit]).intervals.length, 0);
assert.equal(
  diagnose([deficit, { ...deficit, timestamp: 1800000 }]).deficitKWh,
  5,
);
assert.equal(
  diagnose([deficit, { ...deficit, timestamp: 3600000 }]).intervals.length,
  0,
);
const source = sampleCSV(),
  lines = source.trim().split(/\r?\n/);
const [group] = analyzeCSV(source);
assert.equal(group.analysis.kind, "shade");
assert.equal(group.analysis.points.length, 12);
assert.throws(() => analyzeCSV("bad\n1"));
assert.throws(() => analyzeCSV(source + lines[1]));
assert.throws(() =>
  analyzeCSV(source.replace(lines[1].split(",")[0], "invalid-date")),
);
const gap = analyzeCSV(lines.filter((_, i) => i !== 3).join("\n"));
assert.equal(gap[0].missingIntervals, 1);
const safe = reportCSV(analyzeCSV(source.replaceAll("INV-01", "=TEST")), 10);
assert.ok(safe.includes("'=TEST"));
console.log(
  "Physics, daylight guards, persistence, gap handling, CSV validation and safe export passed.",
);
