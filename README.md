# Conversational Data Analyst

A full-stack, chat-style banking data analyst built with React, Node.js, TypeScript, SQLite-compatible SQL.js, and Recharts.

## Features

- Natural-language prompts for monthly onboarding, branch rejection rates, Retail vs SME volume, and top transaction customers
- Text answers, KPI cards, bar/line charts, and data tables
- Copy controls for answers, CSV data, and chart SVG
- Input validation and structured success/error API responses
- Parameter-free, allowlisted, read-only analytical queries
- Seeded sample banking data for branches, customers, onboarding applications, and transactions

## Architecture

- `frontend/`: React + Vite user interface
- `backend/`: Express API, TypeScript query intent classifier, modular analyst service
- `database/seed.sql`: schema and sample data
- `backend/src/database.ts`: SQLite database initialization
- `backend/src/analyst.ts`: fixed analytical query templates selected by allowlisted intent classification

The LLM layer is deliberately mocked: supported questions are classified by keywords, then mapped to fixed SQL templates. This prevents unrestricted model-generated SQL from reaching the database.

## Assumptions

- The sample environment uses SQL.js (an SQLite implementation) for simple local setup.
- Supported analysis is intentionally limited to four documented question patterns.
- Monetary values are displayed as the stored numeric value without locale currency formatting.

## Run locally

Requirements: Node.js 20+ and npm 10+.

```bash
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173`. The API runs at `http://localhost:3001`.

Windows PowerShell can copy the environment file with:

```powershell
Copy-Item .env.example .env
```

## Test and build

```bash
npm test
npm run build
```

The automated tests cover branch rejection ranking and safe rejection of unsupported questions.

## API

`POST /api/chat`

```json
{ "question": "Which branches have the highest rejection rate?" }
```

Responses use `{ "ok": true, "data": ... }` or `{ "ok": false, "error": { "code": "...", "message": "..." } }`.

## Known limitations

- Mock AI supports only the listed four intents.
- SQL.js is in-memory in this demonstration, so updates do not persist across restarts.
- Chart SVG copying copies SVG markup, not a PNG image.
- Authentication and multi-user sessions are not implemented.

## Productionisation

- Replace SQL.js with PostgreSQL or SQL Server and use a migration/seed framework.
- Deploy behind an API gateway with authentication, authorization, rate limits, and HTTPS.
- Replace the mock classifier with a constrained LLM tool layer that still maps to allowlisted query templates or parameterised functions.
- Add query timeouts, connection pooling, observability, and least-privilege read-only database credentials.
- Add CI for tests, linting, type checking, vulnerability scanning, container builds, and migrations.

## AI development disclosure

GitHub Copilot was used to generate and review the TypeScript application structure and code. Architecture, query allowlisting, dataset schema, and implementation decisions were made personally for this submission.
