export type ChartType = "bar" | "line" | "none";
export type Kpi = { label: string; value: string };
export type AnalysisResult = {
  intent: string;
  answer: string;
  table: Array<Record<string, string | number | null>>;
  chartType: ChartType;
  kpis: Kpi[];
};
