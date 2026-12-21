# JOSHIVX — Travel Intelligence

**Explore Smarter. Travel Better.**

JOSHIVX is a BTech project exploring an AI-based multi-agent travel planning and recommendation system. The goal is to help users plan trips using destination, dates, duration, budget, traveller count and interests.

## Current frontend foundation

- React + Vite application scaffold
- Interactive Leaflet map with dark, street and satellite tile layers
- Destination autocomplete using OpenStreetMap Nominatim
- Click-to-drop pins with reverse geocoding
- Current weather and five-day forecast using Open-Meteo
- Destination summaries and available images from Wikipedia
- Trip stop management, drag-and-drop ordering, day counts and notes
- Local browser persistence and text export

## Run the frontend

Requirements: Node.js 20.19+ or 22.12+.

```bash
cd frontend
npm install
npm run dev
```

Create a production build:

```bash
npm run build
```

## Planned AI system

The planned architecture includes a coordinating supervisor and specialized agents for destination discovery, weather/context, budget calculation and itinerary generation. Deterministic code will handle budget arithmetic; language models will handle grounded recommendations and explanations.

## Planned backend

The FastAPI backend and AI-agent implementation are not yet present in this GitHub repository. The local project previously used a FastAPI service on port 8000 with a trip-generation endpoint; those backend source files still need to be synced from the development machine.

## Data services and usage

- Map data/tiles: OpenStreetMap, CARTO and Esri (provider terms and tile usage limits apply)
- Geocoding: OpenStreetMap Nominatim. Follow its usage policy; it is not an unlimited production API.
- Weather: Open-Meteo
- Destination summaries: Wikipedia

These public services are useful for a student prototype, but their free endpoints have usage policies and availability limits. For production traffic, use providers and hosting appropriate to the expected load.

## Security

- Never commit `.env` files, API keys, passwords, access tokens, or private credentials.
- Use a sanitized `.env.example` with placeholder values if configuration documentation is needed.
- Local virtual environments and `node_modules` are excluded by `.gitignore`.

## Project identity

- **Name:** JOSHIVX
- **Tagline:** Explore Smarter. Travel Better.
- **Theme:** Midnight navy, ocean teal, cloud white and slate.
