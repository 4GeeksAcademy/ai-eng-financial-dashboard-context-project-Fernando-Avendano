# Observed Technical Choices and Unknown Rationale

This is a record of what the repository implements, not a formal ADR log. Unless noted otherwise, source evidence establishes the implementation but not why it was chosen or whether it is an approved long-term decision.

## Observed implementation choices

| Area | What is present | What is not established |
|---|---|---|
| Frontend | React/TypeScript application built and served for development with Vite. | Whether the current development serving configuration is intended for production. |
| Backend | FastAPI routes and Pydantic response models are implemented in `backend/app/routes.py`. | Whether the current module organization is intended to remain as the application grows. |
| Financial data | API handlers generate seeded synthetic movements relative to the current date; no database integration is present in this repository. | The planned real data source, persistence requirements, or whether external services provide them. |
| Frontend integration | The UI fetches `/api/metrics`; Vite proxies `/api` to the Compose backend service. | Whether the other implemented API routes are intended for a future UI or external clients. |
| CORS and debugging | The backend configures permissive CORS, and Compose publishes the debug port. | Whether these settings are used only locally or how production access is controlled externally. |

Evidence: [frontend/src/App.tsx](../frontend/src/App.tsx), [frontend/vite.config.ts](../frontend/vite.config.ts), [backend/app/main.py](../backend/app/main.py), [backend/app/routes.py](../backend/app/routes.py), [docker-compose.yml](../docker-compose.yml).

## Unresolved product and architecture questions

- What reporting period should the dashboard represent? The UI label is hardcoded to 2024 while backend mock dates are derived from `date.today()`.
- Will the application use real records, persistent storage, or authentication? None is implemented in this repository; external systems remain unknown.
- What monetary precision and source-of-truth requirements apply if the dashboard is used with real financial records?
- What deployment, CORS, health/readiness, and debug-port requirements apply outside the current development configuration?

These are unresolved questions, not established requirements. See [Phase 2 recommendations and unknowns](../docs/engineering-findings.md#10-potential-risks-and-unknowns) before treating them as planned work.

Evidence: [frontend/src/components/dashboard/dashboard-header.tsx](../frontend/src/components/dashboard/dashboard-header.tsx), [backend/app/routes.py](../backend/app/routes.py), [backend/app/main.py](../backend/app/main.py), [docs/verification.md](../docs/verification.md#12-unknowns).
