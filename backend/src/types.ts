export type ChartType = "bar" | "line" | "none";
export type Kpi = { label: string; value: string };

export type AnalysisResult = {
  intent: string;
  answer: string;
  table: Array<Record<string, string | number | null>>;
  chartType: ChartType;
  kpis: Kpi[];
};

export type ApiResponse =
  | { ok: true; data: AnalysisResult }
  | { ok: false; error: { code: string; message: string } };
