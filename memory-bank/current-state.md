# Current State

## Implemented functionality

- The dashboard displays income, outcome, profit, and profit-margin KPIs, plus income/outcome and profit-percentage charts.
- The frontend currently consumes the base `/api/metrics` endpoint. The backend also implements facets, grouped summaries, top categories, comparisons, alerts, and B2B/B2C endpoints; the frontend does not currently call those endpoints.
- The backend supplies synthetic, generated financial movements rather than persisted user records.

Evidence: [frontend/src/App.tsx](../frontend/src/App.tsx), [frontend/src/lib/financial-utils.ts](../frontend/src/lib/financial-utils.ts), [backend/app/routes.py](../backend/app/routes.py), [Phase 1 functionality and API inventory](../docs/verification.md#6-api-inventory).

## Verification status

- Phase 1 recorded successful Docker startup and runtime checks, 15 backend tests, 5 frontend tests, and passing frontend build and lint.
- After Phase 3, the frontend suite was rerun with the added empty-input case: `cd frontend && npm test` passed with 6 tests.
- A later `npm ci` reported 22 audit findings: 1 low, 12 moderate, 8 high, and 1 critical. No audit fixes were applied.

Evidence: [Phase 1 verification results](../docs/verification.md#8-verification-results), [Phase 1 automated tests](../docs/verification.md#9-automated-testing), [financial-utils.test.ts](../frontend/src/lib/financial-utils.test.ts), [frontend/package.json](../frontend/package.json).

## Known gaps and risks

- **Verified:** The displayed `2024 - Full Year` label does not derive from the backend’s date range, which is based on the current date.
- **Verified:** The generated financial records are synthetic and are not persisted by a database integration in this repository.
- **Verified:** The UI does not expose the backend’s additional analytics and filtering endpoints.
- **Potential operational risk:** CORS allows all origins, and Compose publishes `debugpy` on port `5678`. Compose has no health checks. The repository does not establish whether these development settings are exposed outside local development.
- **Potential quality risks:** Phase 2 identified edge-case and test-coverage gaps, including timezone/month-boundary behavior, reversed comparison date ranges, analytics arithmetic, and frontend loading/error states.
- **Unknown:** External authentication, databases, production deployment, and CI may exist outside this repository.

Evidence: [frontend/src/App.tsx](../frontend/src/App.tsx), [frontend/src/components/dashboard/dashboard-header.tsx](../frontend/src/components/dashboard/dashboard-header.tsx), [backend/app/routes.py](../backend/app/routes.py), [backend/app/main.py](../backend/app/main.py), [docker-compose.yml](../docker-compose.yml), [Phase 2 risks and unknowns](../docs/engineering-findings.md#8-security-and-operational-considerations).

## Candidate follow-ups (not an approved or ordered backlog)

1. Decide the reporting-period semantics and align the label and data.
2. Define real-data, persistence, authentication, and monetary-precision requirements before implementing them.
3. Add focused tests for the remaining date, analytics, and UI-state gaps; the empty-input `computeMonthlyData` case is now covered.
4. Establish deployment-specific CORS, health, debug, and serving requirements if deployment beyond development is planned.

These items come from Phase 2 recommendations and require product or deployment decisions; they are not confirmed commitments.

Evidence: [Phase 2 recommendations](../docs/engineering-findings.md#11-recommendations-for-future-development), [current frontend tests](../frontend/src/lib/financial-utils.test.ts).
