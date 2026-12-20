# JOSHIVX

**Explore Smarter. Travel Better.**

JOSHIVX is a BTech project exploring an AI-based, multi-agent travel planning and recommendation system. The intended system will help users plan trips using destination, dates, duration, budget, traveller count and interests.

## Project vision

The planned system is organized around a coordinating agent and specialist agents for destination discovery, weather/context, accommodation and places, budget estimation, and itinerary generation. Budget arithmetic and other deterministic calculations should be handled by application code rather than delegated to an LLM.

## Planned technology

- **Frontend:** React + Vite
- **Maps:** Leaflet with OpenStreetMap-based map tiles
- **Backend:** Python + FastAPI
- **Agent orchestration:** LangGraph
- **Retrieval:** ChromaDB and sentence-transformer embeddings
- **Database:** Supabase (planned)
- **Weather:** Open-Meteo (planned/integration dependent)

## Current repository status

This repository was empty when connected. This initial commit adds the project overview and repository hygiene files only. The working local frontend, backend, and the separately shared map-dashboard source files have **not yet been synchronized** into this repository.

The next source upload should include the complete project structure, including (as applicable):

```text
JOSHIVX/
├── frontend/
│   ├── src/
│   ├── package.json
│   └── index.html
├── backend/
│   ├── app/
│   └── requirements.txt
├── docs/
├── .gitignore
└── README.md
```

## Local development

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Backend

Activate the backend virtual environment and start FastAPI:

```bash
cd backend
source venv/bin/activate
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

The backend API documentation is available at `http://127.0.0.1:8000/docs` while the server is running.

## Configuration and security

- Never commit `.env` files, API keys, passwords, access tokens, private credentials, or local virtual environments.
- Put required configuration in a local `.env` file and provide a sanitized `.env.example` containing placeholder values only.
- Review third-party map tile and geocoding service usage policies before deployment. Public endpoints are subject to fair-use limits and are not unlimited production infrastructure.

## Project identity

- **Name:** JOSHIVX
- **Tagline:** Explore Smarter. Travel Better.
- **Theme:** Midnight navy, ocean teal, cloud white and slate.
