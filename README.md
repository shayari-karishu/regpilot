# RegPilot — Conflict-Aware Agentic Compliance Intelligence System

> SuRaksha 2.0 Hackathon (Canara Bank) — Team Miss Softies

## What it does
RegPilot is an agentic AI system that:
1. **Monitors** RBI/SEBI/IRDAI/MeitY regulatory circulars
2. **Parses** them using LLM → extracts Measurable Action Points (MAPs)
3. **Detects conflicts** between new and existing regulations using vector similarity
4. **Simulates impact** — effort hours, departments affected, risk assessment
5. **Tracks compliance** via a live dashboard with health scores per department

---

## Quick Start (5 minutes)

### Backend
```bash
cd backend
pip install -r requirements.txt
cp .env .env.local
# Add your Gemini API key to .env (free at https://aistudio.google.com/app/apikey)
uvicorn main:app --reload --port 8000
```
Backend runs at: http://localhost:8000
API docs at: http://localhost:8000/docs

### Frontend
```bash
cd frontend
npm install
npm start
```
Frontend runs at: http://localhost:3000

---

## Tech Stack
| Layer | Technology |
|---|---|
| AI/LLM | Google Gemini 1.5 Flash (free tier) |
| Agents | Custom Python agents (no LangChain dependency) |
| Conflict Detection | ChromaDB vector similarity |
| Backend | FastAPI + SQLAlchemy + SQLite |
| Frontend | React 18 + Recharts |
| Deployment | Render (backend) + Vercel (frontend) |

---

## Project Structure
```
regpilot/
├── backend/
│   ├── main.py                 # FastAPI app + all routes
│   ├── agents/
│   │   ├── parser_agent.py     # LLM circular parsing
│   │   ├── conflict_agent.py   # Vector similarity conflict detection
│   │   ├── monitor_agent.py    # RBI/SEBI scraper + demo data
│   │   └── simulation_agent.py # Impact simulation
│   ├── database/
│   │   ├── models.py           # SQLAlchemy models
│   │   └── connection.py       # DB setup + seeding
│   └── requirements.txt
└── frontend/
    └── src/
        └── App.jsx             # Complete React SPA
```

---

## Deployment

### Backend → Render (free)
1. Push to GitHub
2. New Web Service on render.com → connect repo → set root to `backend`
3. Build: `pip install -r requirements.txt`
4. Start: `uvicorn main:app --host 0.0.0.0 --port $PORT`
5. Add env var: `GEMINI_API_KEY`

### Frontend → Vercel (free)
1. Push to GitHub
2. Import on vercel.com → set root to `frontend`
3. Add env var: `REACT_APP_API_URL=https://your-render-url.onrender.com/api`

---

## Key Differentiators
- **Conflict Detection**: Cross-regulator (RBI vs SEBI) conflict flagging using ChromaDB
- **Impact Simulation**: Pre-compliance effort estimation per department
- **Multilingual**: Detects Hindi circulars (IndicBERT ready)
- **Works without API key**: Full fallback rule-based pipeline

---

## Team Miss Softies — SR University
Built for SuRaksha Cyber Hackathon 2.0 by Canara Bank
