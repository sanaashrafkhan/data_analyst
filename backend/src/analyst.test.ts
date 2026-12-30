import assert from "node:assert/strict";
import test from "node:test";
import { analyze, classifyQuestion, UnsupportedQuestionError } from "./analyst.js";
import { getDatabase } from "./database.js";

test("branch rejection analysis returns a ranked table and highest KPI", async () => {
  const db = await getDatabase();
  const result = analyze(db, "Which branches have the highest rejection rate?");

  assert.equal(result.intent, "branch_rejection");
  assert.equal(result.chartType, "bar");
  assert.equal(result.table.length, 4);
  assert.ok(result.table[0].branch);
  assert.equal(result.kpis[0].label, "Highest rejection rate");
});

test("unsupported questions are rejected rather than converted to SQL", () => {
  assert.throws(
    () => classifyQuestion("tell me a joke"),
    UnsupportedQuestionError,
  );
});
