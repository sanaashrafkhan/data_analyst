import { FormEvent, useRef, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { askQuestion } from "./api";
import type { AnalysisResult } from "./types";

type Message = {
  role: "user" | "assistant";
  text: string;
  result?: AnalysisResult;
};

const suggestions = [
  "Show monthly onboarding applications by customer segment",
  "Which branches have the highest rejection rate?",
  "Compare retail and SME onboarding volumes",
  "Show the top five customers by transaction value",
];

async function copyText(text: string) {
  await navigator.clipboard.writeText(text);
}

function tableToCsv(rows: Array<Record<string, string | number | null>>) {
  if (!rows.length) return "";
  const columns = Object.keys(rows[0]);
  const escape = (value: unknown) => `"${String(value ?? "").replaceAll('"', '""')}"`;
  return [
    columns.map(escape).join(","),
    ...rows.map((row) => columns.map((column) => escape(row[column])).join(",")),
  ].join("\n");
}

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", text: "Ask me a question about branches, onboarding, customers, or transactions." },
  ]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const chartContainerRef = useRef<HTMLDivElement>(null);

  async function submit(event?: FormEvent, suppliedQuestion?: string) {
    event?.preventDefault();
    const text = (suppliedQuestion ?? question).trim();
    if (!text || loading) return;
    setMessages((current) => [...current, { role: "user", text }]);
    setQuestion("");
    setLoading(true);
    try {
      const result = await askQuestion(text);
      setMessages((current) => [...current, { role: "assistant", text: result.answer, result }]);
    } catch (error) {
      const message = error instanceof Error ? error.message : "An unexpected error occurred.";
      setMessages((current) => [...current, { role: "assistant", text: `Error: ${message}` }]);
    } finally {
      setLoading(false);
    }
  }

  function copyChart() {
    const svg = chartContainerRef.current?.querySelector("svg");
    if (!svg) return;
    void copyText(new XMLSerializer().serializeToString(svg));
  }

  return (
    <main className="app-shell">
      <header>
        <div className="brand-mark">DA</div>
        <div>
          <h1>Conversational Data Analyst</h1>
          <p>Ask questions across your banking data</p>
        </div>
        <div className="profile" aria-label="Signed in as Sana Khan">
          <div className="profile-avatar" aria-hidden="true">SK</div>
          <span>Sana Khan</span>
        </div>
      </header>

      <section className="chat" aria-live="polite">
        {messages.map((message, index) => (
          <article className={`message ${message.role}`} key={index}>
            {message.role === "assistant" && <div className="assistant-avatar">DA</div>}
            <div className="message-body">
              <p className="answer">{message.text}</p>
              {message.result && (
                <Result result={message.result} chartContainerRef={chartContainerRef} copyChart={copyChart} />
              )}
            </div>
          </article>
        ))}
        {loading && <article className="message assistant"><div className="assistant-avatar">DA</div><p className="answer loading">Analyzing data...</p></article>}
      </section>

      <footer>
        <div className="suggestions">
          {suggestions.map((suggestion) => (
            <button key={suggestion} type="button" onClick={() => void submit(undefined, suggestion)}>
              {suggestion}
            </button>
          ))}
        </div>
        <form onSubmit={submit}>
          <input
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder="Ask a question about your data..."
            maxLength={500}
            aria-label="Data question"
          />
          <button className="send" type="submit" disabled={loading || !question.trim()} aria-label="Send question">↑</button>
        </form>
      </footer>
    </main>
  );
}

function Result({
  result,
  chartContainerRef,
  copyChart,
}: {
  result: AnalysisResult;
  chartContainerRef: React.RefObject<HTMLDivElement | null>;
  copyChart: () => void;
}) {
  const rows = result.table;
  const columns = rows.length ? Object.keys(rows[0]) : [];
  const xKey = columns[0];
  const yKeys = columns.filter((column) => typeof rows[0]?.[column] === "number");

  return (
    <div className="result">
      {result.kpis.length > 0 && (
        <div className="kpis">
          {result.kpis.map((kpi) => (
            <div className="kpi" key={kpi.label}>
              <span>{kpi.label}</span>
              <strong>{kpi.value}</strong>
            </div>
          ))}
        </div>
      )}

      {rows.length > 0 && (
        <>
          {result.chartType !== "none" && xKey && yKeys.length > 0 && (
            <div className="chart-card" ref={chartContainerRef}>
              <ResponsiveContainer width="100%" height={260}>
                {result.chartType === "line" ? (
                  <LineChart data={rows}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey={xKey} />
                    <YAxis />
                    <Tooltip />
                    {yKeys.map((key) => <Line key={key} type="monotone" dataKey={key} stroke="#1e5aa8" />)}
                  </LineChart>
                ) : (
                  <BarChart data={rows}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey={xKey} />
                    <YAxis />
                    <Tooltip />
                    {yKeys.map((key) => <Bar key={key} dataKey={key} fill="#1e5aa8" radius={[4, 4, 0, 0]} />)}
                  </BarChart>
                )}
              </ResponsiveContainer>
            </div>
          )}

          <div className="table-wrap">
            <table>
              <thead><tr>{columns.map((column) => <th key={column}>{column.replaceAll("_", " ")}</th>)}</tr></thead>
              <tbody>{rows.map((row, index) => (
                <tr key={index}>{columns.map((column) => <td key={column}>{String(row[column] ?? "")}</td>)}</tr>
              ))}</tbody>
            </table>
          </div>
        </>
      )}

      <div className="actions">
        <button type="button" onClick={() => void copyText(result.answer)}>Copy answer</button>
        {rows.length > 0 && <button type="button" onClick={() => void copyText(tableToCsv(rows))}>Copy data</button>}
        {result.chartType !== "none" && rows.length > 0 && <button type="button" onClick={copyChart}>Copy chart SVG</button>}
      </div>
    </div>
  );
}
