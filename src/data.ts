import fixture from "./fixtures/portfolio.json";

export const { campuses, scenarios, date } = fixture;
export type Campus = (typeof campuses)[number];
export type Asset = Campus["assets"][number];
export type Point = Campus["profile"][number];
export const format = (value: number) =>
  value.toLocaleString("en-US", { maximumFractionDigits: 1 });
export const routeNames = {
  overview: "Command center",
  assets: "Asset monitoring",
  diagnostics: "AI diagnostics",
  finance: "Recovery & savings",
  maintenance: "Maintenance",
  architecture: "Model & validation",
  datasets: "Dataset analyzer",
};
export type Page = keyof typeof routeNames;
