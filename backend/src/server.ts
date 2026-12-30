import "dotenv/config";
import cors from "cors";
import express from "express";
import { z } from "zod";
import { analyze, UnsupportedQuestionError } from "./analyst.js";
import { getDatabase } from "./database.js";
import type { ApiResponse } from "./types.js";

const app = express();
app.use(cors({ origin: process.env.FRONTEND_ORIGIN ?? "http://localhost:5173" }));
app.use(express.json({ limit: "10kb" }));

const questionSchema = z.object({
  question: z.string().trim().min(3).max(500),
});

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, status: "healthy" });
});

app.post("/api/chat", async (req, res) => {
  const parsed = questionSchema.safeParse(req.body);
  if (!parsed.success) {
    const response: ApiResponse = {
      ok: false,
      error: { code: "INVALID_INPUT", message: "Question must contain 3 to 500 characters." },
    };
    return res.status(400).json(response);
  }

  try {
    const db = await getDatabase();
    const data = analyze(db, parsed.data.question);
    const response: ApiResponse = { ok: true, data };
    return res.json(response);
  } catch (error) {
    if (error instanceof UnsupportedQuestionError) {
      const response: ApiResponse = {
        ok: false,
        error: { code: "UNSUPPORTED_QUESTION", message: error.message },
      };
      return res.status(422).json(response);
    }
    console.error(error);
    const response: ApiResponse = {
      ok: false,
      error: { code: "DATABASE_ERROR", message: "The data could not be queried. Please try again." },
    };
    return res.status(500).json(response);
  }
});

const port = Number(process.env.PORT ?? 3001);
app.listen(port, () => console.log(`API listening on http://localhost:${port}`));
