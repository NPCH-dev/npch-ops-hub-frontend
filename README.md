# NPCH Ops Hub — Frontend

NPCH Kontrollzentrum — Dashboard für das NobleProg AI Agent Team.

## Struktur

- `index.html` — Hauptdashboard (NPCH Kontrollzentrum)
- `agent-teams.html` — Agent Teams Übersicht
- `finance-agent.html` — Finance Agent Interface
- `finance-dashboard.html` — Finance Dashboard
- `sprint-dashboard.html` — Sprint Dashboard

## Backend API

Verbindet sich mit dem FastAPI Backend unter `https://api.processengine.de`.

## Development

- Feature branches use `feature/<name>-<topic>` and target `develop`.
- `index.html` contains a `npch-branch-test` meta marker to verify the branch/push workflow.
