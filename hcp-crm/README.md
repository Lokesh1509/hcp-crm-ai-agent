# AI-First CRM — HCP Log Interaction Module

An AI-first CRM module for pharma field reps to log interactions with Healthcare Professionals (HCPs) using either a **structured form** or a **conversational chat** powered by a **LangGraph** agent using **Groq (gemma2-9b-it)**.

## Architecture

```
┌──────────────────────┐     REST / JSON      ┌──────────────────────────┐
│  React + Redux UI    │ ───────────────────▶ │  FastAPI Backend         │
│  (Form + Chat)       │                      │  ├─ LangGraph Agent      │
│  Inter font          │ ◀─────────────────── │  ├─ 5 Tools              │
└──────────────────────┘                      │  └─ SQLAlchemy → Postgres│
                                               └─────────────┬────────────┘
                                                             │
                                                      ┌──────▼──────┐
                                                      │  Postgres   │
                                                      └─────────────┘
                                                             │
                                                      ┌──────▼──────┐
                                                      │ Groq LLM    │
                                                      │ gemma2-9b-it│
                                                      └─────────────┘
```

## Tech Stack

| Layer     | Tech                                          |
|-----------|-----------------------------------------------|
| Frontend  | React 18, Redux Toolkit, Vite, Inter font     |
| Backend   | Python 3.11, FastAPI, SQLAlchemy, Pydantic    |
| Agent     | LangGraph + langchain-groq                    |
| LLM       | Groq `gemma2-9b-it`                           |
| DB        | PostgreSQL 15                                 |

## The 5 LangGraph Tools

1. **log_interaction** — Uses the LLM to extract entities (HCP name, product discussed, sentiment, next steps) and summarize free-text notes, then persists an Interaction row.
2. **edit_interaction** — Updates an existing interaction by ID; re-runs summarization if notes change.
3. **schedule_follow_up** — Creates a follow-up task linked to an HCP with due date and reason.
4. **search_hcp** — Fuzzy-searches HCPs by name / specialty / location.
5. **summarize_hcp_history** — Aggregates last N interactions for an HCP and generates an LLM-written engagement summary.

## Local Setup

### 1. Prerequisites
- Python 3.11+
- Node 20+
- Postgres 15 running locally (or Docker)
- Groq API key from https://console.groq.com

### 2. Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate           # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env                # then edit GROQ_API_KEY + DATABASE_URL
python -m app.db.seed               # creates tables + seeds HCPs
uvicorn app.main:app --reload --port 8000
```

Backend docs: http://localhost:8000/docs

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

App: http://localhost:5173

### 4. Postgres (quick Docker)

```bash
docker run --name hcp-pg -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=hcp_crm -p 5432:5432 -d postgres:15
```

```
DATABASE_URL=postgresql+psycopg://postgres:postgres@localhost:5432/hcp_crm
```

## Demo Flow (for video)

1. Open app → HCP list loads (`search_hcp`).
2. Select an HCP → Log Interaction screen with Form tab and Chat tab.
3. Form tab: fill fields → submit → agent runs `log_interaction`.
4. Chat tab: "I met Dr. Sharma today, discussed CardioX, positive response, follow up next Tuesday." → agent chains `log_interaction` + `schedule_follow_up`.
5. "Show me the last 5 interactions with Dr. Sharma" → `summarize_hcp_history`.
6. "Edit interaction #3, mark sentiment as neutral" → `edit_interaction`.

## Project Structure

```
hcp-crm/
├── backend/
│   ├── app/
│   │   ├── main.py                 # FastAPI entry
│   │   ├── agent/
│   │   │   ├── graph.py            # LangGraph state graph
│   │   │   └── tools.py            # 5 tools
│   │   ├── api/
│   │   │   ├── chat.py             # POST /chat  (agent)
│   │   │   ├── interactions.py     # CRUD for form path
│   │   │   └── hcps.py
│   │   ├── db/
│   │   │   ├── models.py           # SQLAlchemy
│   │   │   ├── session.py
│   │   │   └── seed.py
│   │   └── schemas/                # Pydantic
│   ├── requirements.txt
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── App.jsx
    │   ├── main.jsx
    │   ├── store/                  # Redux Toolkit slices
    │   ├── features/
    │   │   ├── hcp/HcpList.jsx
    │   │   ├── log/LogFormTab.jsx
    │   │   └── log/LogChatTab.jsx
    │   ├── api/client.js
    │   └── styles/index.css        # Inter font
    ├── package.json
    └── vite.config.js
```

## License

MIT — free to use for your assignment submission.
