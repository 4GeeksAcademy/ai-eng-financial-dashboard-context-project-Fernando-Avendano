# Architecture and Technology Stack

## Repository map

| Area | Purpose |
|---|---|
| `frontend/src/` | React/TypeScript application, dashboard components, types, and financial utilities. |
| `backend/app/` | FastAPI application setup and API routes, Pydantic models, synthetic data generation, filtering, and aggregation. |
| `backend/tests/` | pytest route and helper tests. |
| `docs/` | Phase 1 verification record and Phase 2 engineering findings. |
| `.agents/rules/` | Project-specific coding-agent conventions. |

Evidence: [frontend/src/App.tsx](../frontend/src/App.tsx), [backend/app/main.py](../backend/app/main.py), [backend/app/routes.py](../backend/app/routes.py), [backend/tests/test_routes.py](../backend/tests/test_routes.py).

## Stack and tooling

- **Frontend:** React and React DOM 19, TypeScript 6, Vite 8, Tailwind CSS 4, Recharts 3, and Lucide icons. `clsx` and `tailwind-merge` back the existing class-merging helper.
- **Frontend development and tests:** npm scripts, TypeScript, ESLint, and Vitest. `frontend/package-lock.json` is present.
- **Backend:** Python 3.13 container image, FastAPI, Pydantic models, and Uvicorn. `requirements.txt` also declares `debugpy`, `pytest`, `pytest-cov`, and `httpx`; backend requirements are not version-pinned there.
- **Infrastructure:** Docker Compose defines `frontend` and `backend` development services. The frontend container uses Node 24; the backend container uses Python 3.13. Source directories are mounted into the containers.

Evidence: [frontend/package.json](../frontend/package.json), [frontend/package-lock.json](../frontend/package-lock.json), [frontend/Dockerfile](../frontend/Dockerfile), [backend/requirements.txt](../backend/requirements.txt), [backend/Dockerfile](../backend/Dockerfile), [docker-compose.yml](../docker-compose.yml).

## Data flow

1. `frontend/src/App.tsx` fetches `/api/metrics` and holds loading, error, and result state.
2. Vite proxies `/api` requests to `http://backend:8000`; `VITE_API_BASE_URL` is an optional frontend override, as shown in `frontend/.env.example`.
3. FastAPI routes in `backend/app/routes.py` generate seeded mock movements using dates relative to `date.today()`. The generator creates 12 groups of 30 records and sorts them by date.
4. The frontend calculates KPIs and monthly chart data in `frontend/src/lib/financial-utils.ts` and passes those results to dashboard components.

The frontend currently consumes `/api/metrics`; other implemented backend endpoints are listed in the [Phase 1 API inventory](../docs/verification.md#6-api-inventory).

Evidence: [frontend/src/App.tsx](../frontend/src/App.tsx), [frontend/vite.config.ts](../frontend/vite.config.ts), [frontend/.env.example](../frontend/.env.example), [frontend/src/lib/financial-utils.ts](../frontend/src/lib/financial-utils.ts), [backend/app/routes.py](../backend/app/routes.py).

## Local services

The repository documents `docker compose up --build` as the startup command. Compose maps the frontend to port `5173`, the backend to `8000`, and the backend debug port to `5678`. The backend exposes `/health`; these are development settings, not evidence of production deployment configuration.

Evidence: [README.md](../README.md), [docker-compose.yml](../docker-compose.yml), [backend/app/routes.py](../backend/app/routes.py), [backend/Dockerfile](../backend/Dockerfile).
