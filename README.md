# PostgreSQL Text-to-SQL Assistant & Analytics Sandbox 🚀

An AI-powered conversational SQL engine that translates plain English queries into production-grade **PostgreSQL** statements with an intelligent **Clarification Engine**, in-browser execution sandbox, schema inspector, and interactive visualization dashboard.

---

## ✨ Features

- 🗣️ **Conversational Text-to-SQL**: Natural language translation powered by Google Gemini AI with schema context awareness.
- 🎯 **Clarification Engine**: Detects ambiguous business logic (e.g. date filters, status constraints, currency metrics) and prompts multiple-choice clarifications before generating SQL.
- ⚡ **Real-Time Execution Sandbox**: Executes queries safely in-browser with live latency metrics, AST validation, and syntax checking.
- 📊 **Dynamic Data Visualizations**: Instant interactive Bar charts, Area/Trend charts, Donut distributions, and Metric summary tiles powered by Recharts.
- 🔍 **Interactive Data Grid**: Column sorting, real-time multi-field search/filter, cell copy, and pagination.
- 📖 **Interactive Schema Browser**: Explore table relationships, primary keys, column data types, descriptions, and sample preview records.
- 📥 **Multi-Format Export**: One-click export to CSV, JSON, TSV, and formatted SQL `INSERT` statements.
- 💾 **Query History & Bookmarks**: Query history log with favorite snippet pinning and instant re-run capability.

---

## 🛠️ Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS, Lucide Icons, Recharts, Motion
- **Backend API**: Node.js, Express, tsx, esbuild
- **AI / LLM**: `@google/genai` (Gemini API)
- **Database Engine**: In-memory PostgreSQL-compatible engine (AlaSQL) & PostgreSQL schema models

---

## 🚀 Getting Started Locally (VS Code)

### Prerequisites
- [Node.js](https://nodejs.org/) (version 18+ or 20+ recommended)
- [Git](https://git-scm.com/)
- [VS Code](https://code.visualstudio.com/)

### Installation

1. **Clone or download the repository**:
   ```bash
   git clone https://github.com/codesage01/postgresql-text-to-sql-assistant--2-.git
   cd postgresql-text-to-sql-assistant--2
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Copy `.env.example` to a new file named `.env`:
   ```bash
   cp .env.example .env
   ```
   Open `.env` and set your secret Gemini API key:
   ```env
   GEMINI_API_KEY="your_actual_gemini_api_key_here"
   ```

4. **Start the development server**:
   ```bash
   npm run dev
   ```
   Open your browser at `http://localhost:3000`.

---

## 🔒 Security Best Practices: Keys to NEVER Push to GitHub

> ⚠️ **CRITICAL SECURITY WARNING**
> Never push real API keys, secrets, or passwords to a public GitHub repository. Scrapers constantly scan GitHub for exposed keys.

### 🚫 Files and Keys to Avoid Committing:

| Type of Secret | Examples / Variable Names | Where it lives |
| :--- | :--- | :--- |
| **AI / LLM API Keys** | `GEMINI_API_KEY`, `OPENAI_API_KEY`, `ANTHROPIC_API_KEY` | `.env` or local system environment |
| **Database Credentials** | `DATABASE_URL`, `PGPASSWORD`, `POSTGRES_CONNECTION_STRING` | `.env` or secret manager |
| **Auth & Encryption Secrets** | `JWT_SECRET`, `SESSION_SECRET`, `ENCRYPTION_KEY` | `.env` |
| **Cloud & Payment Tokens** | `AWS_SECRET_ACCESS_KEY`, `STRIPE_SECRET_KEY`, `FIREBASE_PRIVATE_KEY` | `.env` |
| **Local Environment Files** | `.env`, `.env.local`, `.env.production` | Keep in `.gitignore` |

### ✅ Safe Practice:
- Keep all real values in `.env` (which is in `.gitignore`).
- Only commit `.env.example` with dummy/placeholder values (e.g. `GEMINI_API_KEY="MY_GEMINI_API_KEY"`).




## 📜 Available NPM Scripts

- `npm run dev` - Launches the full-stack Express server with Vite middleware on port `3000`.
- `npm run build` - Builds production frontend assets and bundles the backend server into `dist/server.cjs`.
- `npm run start` - Runs the bundled production server.
- `npm run lint` - Runs TypeScript type-checks (`tsc --noEmit`).

---

## 📄 License

MIT License - feel free to use and adapt this project for your own applications.
