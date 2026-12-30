import { Database } from "sql.js";
import { AnalysisResult } from "./types.js";
import { queryAll } from "./database.js";

type Intent = "monthly_onboarding" | "branch_rejection" | "segment_compare" | "top_customers";

export class UnsupportedQuestionError extends Error {
  constructor() {
    super("I could not determine a supported banking dataset for that question.");
    this.name = "UnsupportedQuestionError";
  }
}

export function classifyQuestion(question: string): Intent {
  const q = question.toLowerCase();
  if (/monthly|month/.test(q) && /onboarding|application/.test(q)) return "monthly_onboarding";
  if (/branch|branches/.test(q) && /(reject|rejection)/.test(q)) return "branch_rejection";
  if (/retail.*sme|sme.*retail|compare.*(retail|sme)/.test(q)) return "segment_compare";
  if (/top.{0,20}(customer|customers)|customer.{0,20}transaction|transaction value/.test(q)) return "top_customers";
  throw new UnsupportedQuestionError();
}

export function analyze(db: Database, question: string): AnalysisResult {
  const intent = classifyQuestion(question);

  if (intent === "monthly_onboarding") {
    const table = queryAll(db, `
      SELECT strftime('%Y-%m', application_date) AS month,
             c.segment,
             COUNT(*) AS applications
      FROM onboarding_applications a
      JOIN customers c ON c.customer_id = a.customer_id
      GROUP BY month, c.segment
      ORDER BY month, c.segment
    `);
    return {
      intent,
      answer: "Monthly onboarding application counts are grouped by customer segment.",
      table,
      chartType: "line",
      kpis: [{ label: "Total applications", value: String(table.reduce((sum, r) => sum + Number(r.applications), 0)) }],
    };
  }

  if (intent === "branch_rejection") {
    const table = queryAll(db, `
      SELECT b.branch_name AS branch,
             COUNT(*) AS applications,
             SUM(CASE WHEN a.status = 'Rejected' THEN 1 ELSE 0 END) AS rejected,
             ROUND(100.0 * SUM(CASE WHEN a.status = 'Rejected' THEN 1 ELSE 0 END) / COUNT(*), 2) AS rejection_rate_pct
      FROM onboarding_applications a
      JOIN branches b ON b.branch_id = a.branch_id
      GROUP BY b.branch_id, b.branch_name
      ORDER BY rejection_rate_pct DESC
    `);
    const worst = table[0];
    return {
      intent,
      answer: worst ? `${worst.branch} has the highest rejection rate at ${worst.rejection_rate_pct}%.` : "No branch data was found.",
      table,
      chartType: "bar",
      kpis: [{ label: "Highest rejection rate", value: `${worst?.rejection_rate_pct ?? 0}%` }],
    };
  }

  if (intent === "segment_compare") {
    const table = queryAll(db, `
      SELECT c.segment,
             COUNT(*) AS onboarding_volume
      FROM onboarding_applications a
      JOIN customers c ON c.customer_id = a.customer_id
      WHERE c.segment IN ('Retail', 'SME')
      GROUP BY c.segment
      ORDER BY onboarding_volume DESC
    `);
    const retail = table.find((r) => r.segment === "Retail")?.onboarding_volume ?? 0;
    const sme = table.find((r) => r.segment === "SME")?.onboarding_volume ?? 0;
    return {
      intent,
      answer: `Retail onboarding volume is ${retail} and SME is ${sme}.`,
      table,
      chartType: "bar",
      kpis: [
        { label: "Retail", value: String(retail) },
        { label: "SME", value: String(sme) },
      ],
    };
  }

  const table = queryAll(db, `
    SELECT c.customer_name AS customer,
           ROUND(SUM(t.amount), 2) AS transaction_value
    FROM transactions t
    JOIN customers c ON c.customer_id = t.customer_id
    GROUP BY c.customer_id, c.customer_name
    ORDER BY transaction_value DESC
    LIMIT 5
  `);
  return {
    intent,
    answer: "The top five customers are ranked by total transaction value.",
    table,
    chartType: "bar",
    kpis: [{ label: "Top customer", value: String(table[0]?.customer ?? "N/A") }],
  };
}
