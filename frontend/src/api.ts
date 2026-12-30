import type { AnalysisResult } from "./types";

export async function askQuestion(question: string): Promise<AnalysisResult> {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question }),
  });
  const body = (await response.json()) as
    | { ok: true; data: AnalysisResult }
    | { ok: false; error: { code: string; message: string } };
  if (!response.ok || !body.ok) {
    throw new Error(!body.ok ? body.error.message : "The request failed.");
  }
  return body.data;
}
