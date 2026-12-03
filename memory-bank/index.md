# Project Memory Bank

This folder is the concise orientation layer for developers and agents. It summarizes the product and current technical context; the Phase 1 and Phase 2 reports remain the detailed verification and engineering records.

## Product overview

The repository contains a financial metrics dashboard. The React frontend fetches `/api/metrics`, computes KPI and monthly aggregates, and displays KPI cards and financial charts. The FastAPI backend generates 360 synthetic financial movements for its API; this is not a persistent financial data store.

Evidence: [frontend/src/App.tsx](../frontend/src/App.tsx), [frontend/src/lib/financial-utils.ts](../frontend/src/lib/financial-utils.ts), [backend/app/routes.py](../backend/app/routes.py).

## Start here

- [Architecture and technology stack](./architecture.md)
- [Observed technical choices and unresolved rationale](./technical-decisions.md)
- [Current functionality, limitations, and candidate follow-ups](./current-state.md)

## Detailed records

- [Phase 1 repository verification](../docs/verification.md) — setup, API inventory, runtime checks, and initial test/build results.
- [Phase 2 engineering findings](../docs/engineering-findings.md) — implementation patterns, risks, recommendations, and unknowns.
- [Agent coding conventions](../.agents/rules/financial-dashboard-conventions.md) — actionable repository-specific instructions; this is not a product specification.

Update this summary when verified product behavior, architecture, or project status changes. Keep recommendations and unknowns labeled rather than presenting them as decisions.
