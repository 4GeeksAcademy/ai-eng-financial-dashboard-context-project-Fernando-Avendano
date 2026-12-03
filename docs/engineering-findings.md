# Phase 2: Engineering Findings

## 1. Executive Summary

- **VERIFIED:** The project is a single-page React/TypeScript dashboard backed by FastAPI. The frontend fetches movement records and calculates KPI totals and monthly chart data locally ([`frontend/src/App.tsx`](../frontend/src/App.tsx#L15), [`frontend/src/lib/financial-utils.ts`](../frontend/src/lib/financial-utils.ts#L21)).
- **VERIFIED:** Backend routes, Pydantic response models, mock-data generation, filtering, and analytics calculations are concentrated in [`backend/app/routes.py`](../backend/app/routes.py#L11).
- **VERIFIED:** The frontend displays a hardcoded 2024 period label, while backend generated dates depend on the current system date ([`frontend/src/App.tsx`](../frontend/src/App.tsx#L49), [`backend/app/routes.py`](../backend/app/routes.py#L65)). The prior runtime verification recorded non-2024 data dates ([`docs/verification.md`](./verification.md#L100)).
- **VERIFIED:** No in-repository authentication or database integration was found. The backend generates data in memory, and CORS is configured broadly ([`backend/app/routes.py`](../backend/app/routes.py#L94), [`backend/app/main.py`](../backend/app/main.py#L6)).
- **VERIFIED:** The prior verification record reports successful Compose startup and probes, 15 backend tests, 5 frontend tests, frontend build, and lint ([`docs/verification.md`](./verification.md#L100), [`docs/verification.md`](./verification.md#L113)). These checks were not rerun for this read-only investigation.

## 2. Repository and Coding Conventions

- **VERIFIED — Organization:** Backend code is under `backend/app/`, with tests in `backend/tests/`. Frontend code is under `frontend/src/`, divided into dashboard components, UI primitives, and a `lib/` directory for types and utilities ([`backend/app/routes.py`](../backend/app/routes.py), [`frontend/src/App.tsx`](../frontend/src/App.tsx), [`frontend/src/lib/financial-utils.ts`](../frontend/src/lib/financial-utils.ts)).
- **VERIFIED — Naming:** Frontend component files use kebab-case; exported components and TypeScript interfaces use PascalCase; frontend functions and variables use camelCase ([`frontend/src/components/dashboard/kpi-row.tsx`](../frontend/src/components/dashboard/kpi-row.tsx#L6), [`frontend/src/components/dashboard/kpi-row.tsx`](../frontend/src/components/dashboard/kpi-row.tsx#L11), [`frontend/src/lib/financial-utils.ts`](../frontend/src/lib/financial-utils.ts#L21)). Backend functions and variables use snake_case, while Pydantic model classes use PascalCase ([`backend/app/routes.py`](../backend/app/routes.py#L22)).
- **VERIFIED — Imports and boundaries:** Frontend imports use the `@/` alias for `src` and relative paths for nearby modules ([`frontend/vite.config.ts`](../frontend/vite.config.ts#L17), [`frontend/src/App.tsx`](../frontend/src/App.tsx#L2)). Python imports are grouped as standard library, third-party packages, then local `app` modules ([`backend/app/routes.py`](../backend/app/routes.py#L1)).
- **VERIFIED — Typing:** Frontend data and component props have explicit types/interfaces ([`frontend/src/lib/financial-types.ts`](../frontend/src/lib/financial-types.ts#L1), [`frontend/src/components/dashboard/kpi-row.tsx`](../frontend/src/components/dashboard/kpi-row.tsx#L6)). Backend request/query values and response schemas use Python type annotations, `Literal`, and Pydantic ([`backend/app/routes.py`](../backend/app/routes.py#L11)).
- **VERIFIED — Tooling rules:** ESLint combines recommended JavaScript/TypeScript, React Hooks, and React Refresh configurations ([`frontend/eslint.config.js`](../frontend/eslint.config.js#L8)). `tsconfig.app.json` enables unused-local and unused-parameter checks but does not set `strict` or `strictNullChecks` ([`frontend/tsconfig.app.json`](../frontend/tsconfig.app.json#L1)).
- **VERIFIED — Formatting:** Source styles are mixed: `App.tsx` uses double quotes and semicolons, while dashboard components commonly use single quotes without semicolons ([`frontend/src/App.tsx`](../frontend/src/App.tsx#L1), [`frontend/src/components/dashboard/dashboard-header.tsx`](../frontend/src/components/dashboard/dashboard-header.tsx#L1)). No formatter configuration/dependency or Python linter/formatter configuration is present in the tracked project files.
- **VERIFIED — Documentation:** The repository contains English and Spanish READMEs and an `AGENTS.md` describing expected agent-guidance locations ([`README.md`](../README.md), [`README.es.md`](../README.es.md), [`AGENTS.md`](../AGENTS.md#L1)). No files were found under `.agents/rules`, `.agents/skills`, or `memory-bank`. [`docs/verification.md`](./verification.md) is the existing technical handover record.

## 3. Frontend Engineering Patterns

- **VERIFIED — Component responsibilities:** `App.tsx` owns initial data loading and page composition; KPI and chart responsibilities are split into dashboard components ([`frontend/src/App.tsx`](../frontend/src/App.tsx#L23), [`frontend/src/components/dashboard/kpi-row.tsx`](../frontend/src/components/dashboard/kpi-row.tsx#L11), [`frontend/src/components/dashboard/income-outcome-chart.tsx`](../frontend/src/components/dashboard/income-outcome-chart.tsx#L49), [`frontend/src/components/dashboard/profit-percent-chart.tsx`](../frontend/src/components/dashboard/profit-percent-chart.tsx#L50)). No multi-page router or global store is present in the tracked frontend.
- **VERIFIED — State and fetching:** Local `useState` values hold metrics, monthly data, loading, and error state; a `useEffect` performs the initial fetch ([`frontend/src/App.tsx`](../frontend/src/App.tsx#L23)). No query/cache library is declared in [`frontend/package.json`](../frontend/package.json#L15).
- **VERIFIED — Calculations and formatting:** Income, outcome, profit, and profit margin are derived from movement arrays; chart values are grouped by year-month ([`frontend/src/lib/financial-utils.ts`](../frontend/src/lib/financial-utils.ts#L21), [`frontend/src/lib/financial-utils.ts`](../frontend/src/lib/financial-utils.ts#L36)). Currency uses `en-US` USD with zero fractional digits; percentages use one decimal place ([`frontend/src/lib/financial-utils.ts`](../frontend/src/lib/financial-utils.ts#L69)).
- **VERIFIED — Loading and errors:** KPI/chart components use skeletons while loading. Fetch failures show a fixed Spanish message and do not display the caught exception; loading clears in `finally` ([`frontend/src/App.tsx`](../frontend/src/App.tsx#L29), [`frontend/src/components/dashboard/kpi-card.tsx`](../frontend/src/components/dashboard/kpi-card.tsx#L34)).
- **VERIFIED — Reusable UI and styling:** Local `Card` and `Skeleton` primitives use `cn`, which combines `clsx` and `tailwind-merge` ([`frontend/src/components/ui/card.tsx`](../frontend/src/components/ui/card.tsx#L5), [`frontend/src/components/ui/skeleton.tsx`](../frontend/src/components/ui/skeleton.tsx#L3), [`frontend/src/lib/utils.ts`](../frontend/src/lib/utils.ts#L1)). Tailwind utilities are paired with CSS custom properties and light/dark theme definitions ([`frontend/src/index.css`](../frontend/src/index.css#L1), [`frontend/src/index.css`](../frontend/src/index.css#L42)).
- **POTENTIAL RISK — Date grouping:** `new Date(m.create_date)` is followed by local `getFullYear()`/`getMonth()` calls ([`frontend/src/lib/financial-utils.ts`](../frontend/src/lib/financial-utils.ts#L7), [`frontend/src/lib/financial-utils.ts`](../frontend/src/lib/financial-utils.ts#L42)). In time zones west of UTC, a date-only value on the first of a month can resolve locally to the prior date and shift the month grouping. Existing tests cover a year boundary, not this timezone/month-boundary case ([`frontend/src/lib/financial-utils.test.ts`](../frontend/src/lib/financial-utils.test.ts#L63)).
- **POTENTIAL RISK — Response validation:** `fetchFinancialData` uses TypeScript return annotations but does not validate the JSON at runtime ([`frontend/src/App.tsx`](../frontend/src/App.tsx#L15)). A response-contract mismatch may therefore surface later during rendering or calculation.

## 4. Backend Engineering Patterns

- **VERIFIED — Application structure:** `main.py` creates the FastAPI app, installs CORS middleware, and registers one router ([`backend/app/main.py`](../backend/app/main.py#L1)). The router module also contains models, mock generation, filtering, aggregation, and endpoint handlers ([`backend/app/routes.py`](../backend/app/routes.py#L11)).
- **VERIFIED — Schemas and inputs:** Pydantic models cover movement, facets, summary, category ranking, comparison, and alerts ([`backend/app/routes.py`](../backend/app/routes.py#L22)). Query values use type annotations and `Literal`; top-category limit and alert threshold have `Query` bounds ([`backend/app/routes.py`](../backend/app/routes.py#L248), [`backend/app/routes.py`](../backend/app/routes.py#L287), [`backend/app/routes.py`](../backend/app/routes.py#L342)).
- **VERIFIED — Business logic:** Filtering, ordering, summaries, top-category totals, net calculations, and alert detection are plain functions in the route module ([`backend/app/routes.py`](../backend/app/routes.py#L107), [`backend/app/routes.py`](../backend/app/routes.py#L161), [`backend/app/routes.py`](../backend/app/routes.py#L190), [`backend/app/routes.py`](../backend/app/routes.py#L211), [`backend/app/routes.py`](../backend/app/routes.py#L219)). There are no separate repository/service/domain-layer modules in the tracked tree.
- **VERIFIED — Data generation:** Endpoints call `generate_mock_movements(seed=42)`. The generator seeds Python’s module-global random generator, derives dates from `date.today()`, and creates 30 entries per month ([`backend/app/routes.py`](../backend/app/routes.py#L65), [`backend/app/routes.py`](../backend/app/routes.py#L94), [`backend/app/routes.py`](../backend/app/routes.py#L248)).
- **VERIFIED — Error handling:** No custom exception handlers or `HTTPException` usage were found in the app. Query constraints are expressed through types and `Query`; custom error-response behavior is not established by the source.
- **POTENTIAL RISK — Empty facets input:** `build_metrics_facets` reads the first and last entries after sorting ([`backend/app/routes.py`](../backend/app/routes.py#L150)). Current route generation always supplies 360 records, but this helper would fail if reused with an empty list.
- **POTENTIAL RISK — Comparison date order:** Comparison requires start and end dates but does not explicitly reject `end_date < start_date` before deriving the previous interval ([`backend/app/routes.py`](../backend/app/routes.py#L305)).
- **POTENTIAL RISK — Global random state:** Seeding and using module-level `random` functions in request processing mutates process-global state ([`backend/app/routes.py`](../backend/app/routes.py#L3), [`backend/app/routes.py`](../backend/app/routes.py#L94)). Concurrent requests could interleave draws; this matters mainly if the generator is retained beyond mock/test use.

## 5. Frontend/Backend Integration

- **VERIFIED — Contract:** Backend `FinancialMovement` fields are `create_date`, `amount`, `operation_type`, `category`, and `business_type` ([`backend/app/routes.py`](../backend/app/routes.py#L22)). The frontend wire type mirrors those names and types ([`frontend/src/lib/financial-types.ts`](../frontend/src/lib/financial-types.ts#L1)).
- **VERIFIED — Communication:** The frontend requests relative `/api/metrics`; Vite proxies `/api` to `http://backend:8000` ([`frontend/src/App.tsx`](../frontend/src/App.tsx#L13), [`frontend/src/App.tsx`](../frontend/src/App.tsx#L16), [`frontend/vite.config.ts`](../frontend/vite.config.ts#L8)).
- **VERIFIED — Environment convention:** `VITE_API_BASE_URL` is optional and defaults to an empty string in `App.tsx`; `.env.example` documents it ([`frontend/src/App.tsx`](../frontend/src/App.tsx#L13), [`frontend/.env.example`](../frontend/.env.example#L1)). Compose does not set it ([`docker-compose.yml`](../docker-compose.yml)).
- **VERIFIED — UI/API gap:** Only `/api/metrics` is called by the UI. Filters, facets, summary, ranking, comparison, alerts, and B2B/B2C endpoints are not wired into the page ([`frontend/src/App.tsx`](../frontend/src/App.tsx#L15), [`backend/app/routes.py`](../backend/app/routes.py#L262)).
- **VERIFIED — Period mismatch:** The UI passes “2024 - Full Year” while backend record years are derived from the current date ([`frontend/src/App.tsx`](../frontend/src/App.tsx#L49), [`backend/app/routes.py`](../backend/app/routes.py#L65)). The runtime evidence is in [`docs/verification.md`](./verification.md#L100).

## 6. Testing and Quality Practices

- **VERIFIED — Backend organization:** One pytest module creates a module-level `TestClient`; `conftest.py` inserts the backend directory into `sys.path` and defines no fixtures ([`backend/tests/test_routes.py`](../backend/tests/test_routes.py#L1), [`backend/tests/conftest.py`](../backend/tests/conftest.py#L1)).
- **VERIFIED — Backend coverage:** Tests cover generator count/order, date filtering, health, movement filters, B2B/B2C endpoints, facets, summary response shape, category ordering, comparison response keys, and alert shape ([`backend/tests/test_routes.py`](../backend/tests/test_routes.py#L12)). The prior recorded result was 15 passed ([`docs/verification.md`](./verification.md#L113)).
- **VERIFIED — Frontend coverage:** Five Vitest cases cover KPI totals/no-income behavior, monthly aggregation across a year boundary, and currency/percent formatting ([`frontend/src/lib/financial-utils.test.ts`](../frontend/src/lib/financial-utils.test.ts#L35)). The prior recorded result was 5 passed ([`docs/verification.md`](./verification.md#L113)).
- **VERIFIED — Coverage gaps:** No React render, browser/API integration, end-to-end, invalid-query, reversed-date-range, empty-facets, or CORS tests are present in the tracked test files. The comparison test checks response keys rather than arithmetic; the alerts test checks type/shape when results exist ([`backend/tests/test_routes.py`](../backend/tests/test_routes.py#L157), [`frontend/src/lib/financial-utils.test.ts`](../frontend/src/lib/financial-utils.test.ts)).
- **VERIFIED — Quality commands:** Frontend package scripts provide build (`tsc -b && vite build`), ESLint, and Vitest commands ([`frontend/package.json`](../frontend/package.json#L6)). Results and warnings from the previous verification are recorded in [`docs/verification.md`](./verification.md#L113).
- **VERIFIED — CI configuration:** No CI workflow files appear in the tracked repository inventory. This establishes no in-repository workflow configuration, not whether external CI exists.

## 7. Dependencies and Infrastructure

- **VERIFIED — Frontend dependencies:** `frontend/package.json` declares React, Recharts, Lucide, Tailwind, Vite, TypeScript, Vitest, ESLint, and utilities ([`frontend/package.json`](../frontend/package.json#L15)).
- **POTENTIAL RISK — Declared dependency without source usage:** `class-variance-authority` is declared but no source import or `cva()` usage was found. `clsx` and `tailwind-merge` are used by `cn` ([`frontend/package.json`](../frontend/package.json#L15), [`frontend/src/lib/utils.ts`](../frontend/src/lib/utils.ts#L1)).
- **VERIFIED — Version management:** The frontend has a `package-lock.json`; `package.json` uses semver ranges. Backend requirements list dependencies without version pins ([`frontend/package.json`](../frontend/package.json), [`frontend/package-lock.json`](../frontend/package-lock.json), [`backend/requirements.txt`](../backend/requirements.txt)).
- **POTENTIAL RISK — Reproducibility:** The frontend Dockerfile runs `npm install`, not `npm ci`; backend dependency versions and container base tags are not fully immutable ([`frontend/Dockerfile`](../frontend/Dockerfile#L1), [`backend/Dockerfile`](../backend/Dockerfile#L1), [`backend/requirements.txt`](../backend/requirements.txt)).
- **VERIFIED — Development orientation:** Compose mounts source directories; frontend runs Vite and backend runs Uvicorn with reload. The backend also starts debugpy on port 5678 ([`docker-compose.yml`](../docker-compose.yml#L2), [`frontend/Dockerfile`](../frontend/Dockerfile#L12), [`backend/Dockerfile`](../backend/Dockerfile#L12)).
- **UNKNOWN:** No production Docker image, deployment manifest, or production run configuration is established by tracked files.

## 8. Security and Operational Considerations

- **VERIFIED:** No in-app authentication implementation was found in the app setup or routes ([`backend/app/main.py`](../backend/app/main.py#L1), [`backend/app/routes.py`](../backend/app/routes.py#L243)).
- **VERIFIED:** CORS allows all origins, methods, and headers while enabling credentials ([`backend/app/main.py`](../backend/app/main.py#L6)).
- **POTENTIAL RISK:** If this development configuration is exposed beyond local development, permissive CORS and the published debugpy port may be inappropriate. The repository does not establish that it is deployed publicly; production exposure is **UNKNOWN**.
- **VERIFIED:** Compose publishes frontend port 5173 and backend ports 8000 and 5678, but defines no health checks or restart policy ([`docker-compose.yml`](../docker-compose.yml#L1)).
- **VERIFIED:** Frontend fetch failures are converted to a generic user message with no retry behavior ([`frontend/src/App.tsx`](../frontend/src/App.tsx#L29)).
- **VERIFIED:** The prior build/install recorded 22 npm audit findings, a frontend bundle-size warning, a Starlette TestClient deprecation warning, and a debugpy frozen-module warning ([`docs/verification.md`](./verification.md#L127)). Package-level causes and wider impact are **UNKNOWN** here.
- **UNKNOWN:** Whether external identity, gateway, firewall, secrets-management, or production monitoring systems are used outside this repository.

## 9. Verified Engineering Issues

These are directly evidenced behaviors or gaps; they are not all necessarily defects without product requirements.

- **VERIFIED — Misleading period display:** The page passes a 2024 label while backend dates depend on the current date; previous runtime verification recorded non-2024 dates ([`frontend/src/App.tsx`](../frontend/src/App.tsx#L49), [`backend/app/routes.py`](../backend/app/routes.py#L65), [`docs/verification.md`](./verification.md#L100)).
- **VERIFIED — Backend/UI capability gap:** Analytics and filters are implemented server-side, but the UI only requests the unfiltered `/api/metrics` endpoint ([`frontend/src/App.tsx`](../frontend/src/App.tsx#L15), [`backend/app/routes.py`](../backend/app/routes.py#L262)).
- **VERIFIED — Synthetic-only data path:** Current endpoints generate mock records; no persistence integration is present in the repository ([`backend/app/routes.py`](../backend/app/routes.py#L94), [`backend/requirements.txt`](../backend/requirements.txt)).
- **VERIFIED — Reduced display precision:** Currency formatting displays whole USD amounts although movement amounts may be fractional ([`frontend/src/lib/financial-utils.ts`](../frontend/src/lib/financial-utils.ts#L69), [`frontend/src/lib/financial-types.ts`](../frontend/src/lib/financial-types.ts#L5)). Whether cents should be visible is a product requirement and is **UNKNOWN**.
- **VERIFIED — Generic fetch failure reporting:** Network/HTTP failures become one fixed UI message, limiting user-visible diagnostics ([`frontend/src/App.tsx`](../frontend/src/App.tsx#L15), [`frontend/src/App.tsx`](../frontend/src/App.tsx#L35)).

## 10. Potential Risks and Unknowns

- **POTENTIAL RISK — Monetary arithmetic:** Backend amounts are `float` and frontend amounts are `number`; both layers aggregate using floating-point arithmetic ([`backend/app/routes.py`](../backend/app/routes.py#L22), [`backend/app/routes.py`](../backend/app/routes.py#L211), [`frontend/src/lib/financial-utils.ts`](../frontend/src/lib/financial-utils.ts#L21)). This matters if the dashboard becomes a source of accounting-grade values.
- **POTENTIAL RISK — Time-dependent mock data:** Seeded random values are paired with dates derived from `date.today()`, so generated years/ranges change over time ([`backend/app/routes.py`](../backend/app/routes.py#L65), [`backend/app/routes.py`](../backend/app/routes.py#L94)).
- **POTENTIAL RISK — Input edge cases:** Empty facet input and reversed comparison dates are not explicitly guarded ([`backend/app/routes.py`](../backend/app/routes.py#L150), [`backend/app/routes.py`](../backend/app/routes.py#L305)). Current route generation is non-empty; reversed-date behavior is not tested.
- **POTENTIAL RISK — Test depth:** Existing tests do not exercise rendered UI, browser timezone behavior, request failure handling, or analytics arithmetic comprehensively ([`frontend/src/lib/financial-utils.test.ts`](../frontend/src/lib/financial-utils.test.ts), [`backend/tests/test_routes.py`](../backend/tests/test_routes.py)).
- **UNKNOWN — Product requirements:** Intended currency precision, reporting-period semantics, whether analytics should be interactive, and whether authentication/persistence are in scope.
- **UNKNOWN — External systems:** Production environment, external authentication/database services, external CI, and real data sources.

## 11. Recommendations for Future Development

- **RECOMMENDATION:** Decide the intended reporting period and make the UI label derive from the same dates as the API data, or filter the data to match the label.
- **RECOMMENDATION:** If real financial records are introduced, define the source of truth and monetary precision explicitly; consider decimal or integer minor-unit representation across the API and frontend.
- **RECOMMENDATION:** Keep frontend wire types synchronized with Pydantic response models; consider runtime response validation if API evolution makes contract drift likely.
- **RECOMMENDATION:** Add focused tests for timezone/month-boundary grouping, empty datasets, reversed date ranges, comparison arithmetic, alert calculations, and frontend loading/error states.
- **RECOMMENDATION:** Before deployment beyond development, define allowed CORS origins, required authentication, health/readiness checks, debug-port handling, and production-serving configuration from explicit deployment requirements.
- **RECOMMENDATION:** Decide on a Python dependency lock/pinning approach and use lockfiles consistently in container builds.
- **RECOMMENDATION:** Agree on formatting rules before introducing a formatter; the repository currently has mixed styles and no formatter configuration.
- **RECOMMENDATION:** Keep the existing component boundaries. Consider splitting backend route/business logic into modules only if growth makes the current organization difficult to maintain.

## 12. Evidence Index

| Evidence area | Primary repository evidence |
|---|---|
| Verified baseline and prior runtime/tests | [`docs/verification.md`](./verification.md) |
| Project layout and local instructions | [`README.md`](../README.md), [`README.es.md`](../README.es.md), [`AGENTS.md`](../AGENTS.md) |
| Frontend entry, fetching, state, composition | [`frontend/src/main.tsx`](../frontend/src/main.tsx), [`frontend/src/App.tsx`](../frontend/src/App.tsx) |
| Frontend calculations and wire types | [`frontend/src/lib/financial-utils.ts`](../frontend/src/lib/financial-utils.ts), [`frontend/src/lib/financial-types.ts`](../frontend/src/lib/financial-types.ts) |
| Frontend components, styling, reusable primitives | [`frontend/src/components/dashboard/`](../frontend/src/components/dashboard/), [`frontend/src/components/ui/`](../frontend/src/components/ui/), [`frontend/src/index.css`](../frontend/src/index.css), [`frontend/src/lib/utils.ts`](../frontend/src/lib/utils.ts) |
| Backend app, schemas, business logic, endpoints | [`backend/app/main.py`](../backend/app/main.py), [`backend/app/routes.py`](../backend/app/routes.py) |
| Test organization/coverage | [`backend/tests/`](../backend/tests/), [`frontend/src/lib/financial-utils.test.ts`](../frontend/src/lib/financial-utils.test.ts) |
| Tooling/dependency declarations | [`frontend/package.json`](../frontend/package.json), [`frontend/package-lock.json`](../frontend/package-lock.json), [`backend/requirements.txt`](../backend/requirements.txt), [`frontend/tsconfig.app.json`](../frontend/tsconfig.app.json), [`frontend/eslint.config.js`](../frontend/eslint.config.js) |
| Runtime/infrastructure configuration | [`docker-compose.yml`](../docker-compose.yml), [`frontend/Dockerfile`](../frontend/Dockerfile), [`backend/Dockerfile`](../backend/Dockerfile), [`frontend/vite.config.ts`](../frontend/vite.config.ts) |

## 13. Candidate Agent Rules for Phase 3

### Rules grounded in verified repository conventions

- **VERIFIED CONVENTION:** Use the existing directory split: dashboard components under `frontend/src/components/dashboard/`, shared UI under `frontend/src/components/ui/`, and frontend types/calculations under `frontend/src/lib/`.
- **VERIFIED CONVENTION:** Follow the observed naming patterns: kebab-case component files, PascalCase component/model/type names, camelCase frontend functions, and snake_case backend functions.
- **VERIFIED CONVENTION:** Use the configured `@/` alias for frontend `src` imports and the existing `cn` helper for merging Tailwind classes.
- **VERIFIED CONVENTION:** Keep request/response field names consistent between the Pydantic models and the frontend movement type.
- **VERIFIED CONVENTION:** Add frontend utility tests using Vitest and backend route/helper tests using pytest, following the existing test locations and naming patterns.

### Proposed safeguards, not existing conventions

- **RECOMMENDATION:** Add tests for UI rendering/API behavior, error states, date boundaries, empty inputs, and arithmetic correctness where those requirements are defined.
- **RECOMMENDATION:** Define explicit rules for money precision, reporting periods, API response validation, and error handling before expanding the app.
- **RECOMMENDATION:** Document production-only requirements for authentication, CORS, debugpy, health checks, dependency pinning, and deployment.

These safeguards are proposals for future review; they are not claims about current repository conventions.
