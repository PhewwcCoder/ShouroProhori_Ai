import { diagnose, physicsAC, HOUR, type Sample } from "./analysis.ts";

export const MAX_BYTES = 2 * 1024 * 1024;
const required = [
  "timestamp",
  "asset_id",
  "capacity_kwp",
  "irradiance_w_m2",
  "module_temp_c",
  "actual_ac_kw",
  "interval_minutes",
];
const optional = ["plant_id", "actual_dc_kw", "inverter_limit_kw"];
export const schema = [
  [
    "timestamp",
    "ISO 8601 with Z or UTC offset. Start of the averaging interval.",
  ],
  [
    "asset_id",
    "Inverter identifier. Include plant_id when identifiers repeat across sites.",
  ],
  ["capacity_kwp", "Installed DC capacity in kWp."],
  [
    "irradiance_w_m2",
    "Interval-average plane-of-array irradiance, 0–1600 W/m².",
  ],
  ["module_temp_c", "Module temperature in °C, −60 to 110."],
  [
    "actual_ac_kw",
    "Interval-average inverter AC power in kW, zero or greater.",
  ],
  [
    "interval_minutes",
    "Whole minutes per record, 1–180. Each asset uses a fixed cadence.",
  ],
  ["plant_id", "Optional site identifier."],
  ["actual_dc_kw", "Optional simultaneous DC input in kW."],
  [
    "inverter_limit_kw",
    "Optional inverter AC rating. Defaults to the DC nameplate value in kW.",
  ],
];

function parseCSV(text: string) {
  const rows: string[][] = [];
  let row: string[] = [],
    field = "",
    quoted = false,
    closed = false;
  function endField() {
    if (row.length > 30)
      throw new Error("Too many columns. Use the telemetry schema.");
    row.push(field.trim());
    field = "";
    closed = false;
  }
  function endRow() {
    endField();
    if (row.some((value) => value !== "")) rows.push(row);
    if (rows.length > 12001)
      throw new Error("Use up to 12,000 data rows per file.");
    row = [];
  }
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch !== '"') field += ch;
      else if (text[i + 1] === '"') {
        field += '"';
        i++;
      } else {
        quoted = false;
        closed = true;
      }
    } else if (ch === ",") endField();
    else if (ch === "\r" || ch === "\n") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      endRow();
    } else if (ch === '"' && !field && !closed) quoted = true;
    else if (ch === '"' || closed)
      throw new Error(
        "Invalid CSV quoting. Use doubled quotes inside quoted fields.",
      );
    else field += ch;
  }
  if (quoted) throw new Error("A quoted field is missing its closing quote.");
  endRow();
  return rows;
}

function timestampValue(raw: string) {
  const parts =
    /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d{1,3})?)?(Z|[+-](\d{2}):(\d{2}))$/.exec(
      raw,
    );
  if (!parts) return NaN;
  const [, year, month, day, hour, minute, second, , offsetHour, offsetMinute] =
    parts;
  const lastDay = new Date(Date.UTC(+year, +month, 0)).getUTCDate();
  if (
    +month < 1 ||
    +month > 12 ||
    +day < 1 ||
    +day > lastDay ||
    +hour > 23 ||
    +minute > 59 ||
    +(second ?? 0) > 59 ||
    +(offsetHour ?? 0) > 14 ||
    +(offsetMinute ?? 0) > 59 ||
    (+offsetHour === 14 && +offsetMinute > 0)
  )
    return NaN;
  return Date.parse(raw);
}

export function analyzeCSV(content: string) {
  if (new TextEncoder().encode(content).byteLength > MAX_BYTES)
    throw new Error("Choose a CSV file smaller than 2 MiB.");
  const [header, ...records] = parseCSV(content.replace(/^\uFEFF/, ""));
  if (!header || records.length === 0)
    throw new Error("Include a header and at least one telemetry row.");
  if (new Set(header).size !== header.length)
    throw new Error("Column names must be unique.");
  const missing = required.filter((k) => !header.includes(k));
  if (missing.length)
    throw new Error(
      "Missing required columns: " +
        missing.join(", ") +
        ". Use the sample headers and units.",
    );
  const unsupported = header.filter(
    (k) => ![...required, ...optional].includes(k),
  );
  if (unsupported.length)
    throw new Error(
      "Unsupported columns: " +
        unsupported.join(", ") +
        ". Match the schema and units.",
    );
  type Group = {
    plant: string;
    asset: string;
    samples: Sample[];
    minutes: number;
    capacity: number;
    limit: number;
  };
  const groups = new Map<string, Group>();
  records.forEach((fields, i) => {
    const number = i + 2;
    const fail = (message: string): never => {
      throw new Error("Record " + number + ": " + message);
    };
    if (fields.length !== header.length)
      fail("column count differs from the header.");
    const value = (key: string) => fields[header.indexOf(key)];
    function numeric(key: string, min: number, max: number) {
      const raw = value(key);
      const n = Number(raw);
      if (
        !raw ||
        !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[Ee][+-]?\d+)?$/.test(raw) ||
        !Number.isFinite(n) ||
        n < min ||
        n > max
      )
        fail("check " + key + " and its measurement unit.");
      return n;
    }
    const timestamp = timestampValue(value("timestamp"));
    if (!Number.isFinite(timestamp))
      fail("use a valid ISO timestamp with a UTC offset.");
    const plant = value("plant_id") ?? "",
      asset = value("asset_id");
    if (
      !asset ||
      (header.includes("plant_id") && !plant) ||
      [plant, asset].some((s) => /[\u0000-\u001f]/.test(s) || s.length > 128)
    )
      fail("provide a valid asset and site identifier (up to 128 characters).");
    const capacity = numeric("capacity_kwp", 0.001, 10_000_000);
    const limit = value("inverter_limit_kw")
      ? numeric("inverter_limit_kw", 0.001, 10_000_000)
      : capacity;
    const irradiance = numeric("irradiance_w_m2", 0, 1600),
      temp = numeric("module_temp_c", -60, 110);
    const actual = numeric("actual_ac_kw", 0, 10_000_000);
    const dc = value("actual_dc_kw")
      ? numeric("actual_dc_kw", 0, 10_000_000)
      : undefined;
    const minutes = numeric("interval_minutes", 1, 180);
    if (!Number.isInteger(minutes))
      fail("interval_minutes must be a whole number.");
    const expected = physicsAC(capacity, irradiance, temp, -0.004, limit);
    const key = JSON.stringify([plant, asset]);
    const group = groups.get(key) ?? {
      plant,
      asset,
      minutes,
      capacity,
      limit,
      samples: [],
    };
    if (
      minutes !== group.minutes ||
      capacity !== group.capacity ||
      limit !== group.limit
    )
      fail(
        "cadence or equipment rating changed within one asset. Split the file at the change.",
      );
    group.samples.push({
      timestamp,
      hours: minutes / 60,
      expected,
      actual,
      dc,
      capacityKW: capacity,
    });
    groups.set(key, group);
  });
  return [...groups.values()].map((group) => {
    group.samples.sort((a, b) => a.timestamp - b.timestamp);
    let missingIntervals = 0;
    for (let i = 1; i < group.samples.length; i++) {
      const dt = group.samples[i].timestamp - group.samples[i - 1].timestamp;
      if (!dt)
        throw new Error(
          "Duplicate timestamp for " +
            group.asset +
            " at " +
            new Date(group.samples[i].timestamp).toISOString() +
            ".",
        );
      const steps = dt / (group.minutes * 60_000);
      if (!Number.isInteger(steps))
        throw new Error(
          "Misaligned or overlapping intervals for " +
            group.asset +
            ". Check timestamps and interval_minutes.",
        );
      missingIntervals += steps - 1;
    }
    return {
      plant: group.plant,
      asset: group.asset,
      missingIntervals,
      analysis: diagnose(group.samples),
    };
  });
}

export type UploadResult = ReturnType<typeof analyzeCSV>;
export function sampleCSV() {
  const lines = [required.concat("plant_id", "actual_dc_kw").join(",")];
  for (let i = 0; i < 12; i++) {
    const irradiance = Math.round(800 * Math.sin((Math.PI * (i + 0.5)) / 12));
    const temp = 25 + irradiance * 0.02;
    const expected = physicsAC(20, irradiance, temp);
    const actual = expected * (i >= 4 && i <= 6 ? 0.55 : 1);
    lines.push(
      [
        new Date(Date.UTC(2026, 11, 5) + i * HOUR).toISOString(),
        "INV-01",
        20,
        irradiance,
        temp.toFixed(2),
        actual.toFixed(3),
        60,
        "Sample site",
        (actual / 0.96).toFixed(3),
      ].join(","),
    );
  }
  return lines.join("\r\n") + "\r\n";
}

function textCell(value: string) {
  const safe = /^[\s]*[=+\-@]/.test(value) ? "'" + value : value;
  return '"' + safe.replace(/"/g, '""') + '"';
}
export function reportCSV(result: UploadResult, tariff: number) {
  const rows = [
    "plant_id,asset_id,timestamp,observed_hours,expected_ac_kw,actual_ac_kw,residual_pct,sustained_anomaly,eligible_deficit_kwh,gross_loss_bdt,asset_hypothesis,inspection,tariff_bdt_per_kwh",
  ];
  for (const g of result) {
    for (const p of g.analysis.points) {
      const deficit =
        p.normalized === null
          ? 0
          : Math.max(0, p.expected - p.actual) * p.hours;
      rows.push(
        [
          textCell(g.plant),
          textCell(g.asset),
          new Date(p.timestamp).toISOString(),
          p.hours,
          p.expected.toFixed(4),
          p.actual,
          p.normalized?.toFixed(2) ?? "",
          p.anomaly,
          deficit.toFixed(4),
          (deficit * tariff).toFixed(2),
          textCell(g.analysis.cause),
          textCell(g.analysis.inspection),
          tariff,
        ].join(","),
      );
    }
  }
  return rows.join("\r\n") + "\r\n";
}
