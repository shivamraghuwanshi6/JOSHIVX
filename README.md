# JOSHIVX — Travel Intelligence

**Explore Smarter. Travel Better.**

JOSHIVX is a BTech project exploring an AI-based multi-agent travel planning and recommendation system. The goal is to help users plan trips using destination, dates, duration, budget, traveller count and interests.

## Current frontend foundation

- Interactive Leaflet map with dark, street and satellite tile layers
- Destination autocomplete using OpenStreetMap Nominatim
- Click-to-drop pins with reverse geocoding
- Current weather and five-day forecast using Open-Meteo
- Destination summaries and available images from Wikipedia
- Trip stop management, drag-and-drop ordering, day counts and notes
- Local browser persistence and text export

## Planned AI system

The planned architecture includes a coordinating supervisor and specialized agents for destination discovery, weather/context, budget calculation and itinerary generation. Deterministic code will handle budget arithmetic; language models will handle grounded recommendations and explanations.

## Frontend setup

This repository currently contains the dashboard source files under `frontend/src`. To run it, the complete React + Vite frontend scaffold and dependencies must also be present.

Typical setup once the scaffold is available:

```bash
cd frontend
npm install
npm install leaflet
npm run dev
```

The React entry point should import `src/main.jsx`; the dashboard imports Leaflet's stylesheet directly.

## Data services and usage

- Map data/tiles: OpenStreetMap, CARTO and Esri (provider terms and tile usage limits apply)
- Geocoding: OpenStreetMap Nominatim. Requests are debounced; follow the Nominatim usage policy. It is not an unlimited production API.
- Weather: Open-Meteo
- Destination summaries: Wikipedia

These public services are useful for a student prototype, but their free endpoints have usage policies and availability limits. For production traffic, use providers and hosting appropriate to the expected load.

## Repository status

The map dashboard source and styling are committed. The complete local Vite scaffold, backend source, dependency lockfiles, and AI-agent implementation have not yet been synchronized to this repository. Add those project files in later commits after reviewing them. Never commit `.env` files, API keys, passwords or other secrets.
