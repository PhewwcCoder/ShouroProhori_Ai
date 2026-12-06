import { evaluate } from "../src/evaluation.ts";

const report = evaluate();
console.log(
  "Synthetic equipment benchmark. Split in whole consecutive days (36 / 12 / 12).",
);
console.table(
  report.scores.map((s) => ({
    model: s.name,
    validationMAE: s.validation.mae,
    testMAE: s.test.mae,
    testRMSE: s.test.rmse,
    testR2: s.test.r2,
    normalizedRMSEPercent: s.test.nrmse,
  })),
);
console.log("Selected by validation MAE:", report.selected);
console.log("Held-out synthetic interval detection:", report.detection);
