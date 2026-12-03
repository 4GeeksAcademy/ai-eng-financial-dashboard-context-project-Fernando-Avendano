# Financial Dashboard Conventions

Use these repository-specific conventions when changing this project. Evidence paths are relative to the repository root; the cited files show the existing implementation.

## Project structure

- Keep dashboard components in `frontend/src/components/dashboard/` and reusable UI primitives in `frontend/src/components/ui/`. For example, `dashboard-header.tsx` is a dashboard component and `card.tsx` is a shared UI primitive.
- Keep frontend types, financial calculations, and formatting utilities in `frontend/src/lib/`, following `financial-types.ts` and `financial-utils.ts`.
- Backend routes, Pydantic models, and related filtering and aggregation logic currently live in `backend/app/routes.py`. Extend the existing organization rather than assuming a separate service or model layer.

Evidence: `frontend/src/components/dashboard/dashboard-header.tsx`, `frontend/src/components/ui/card.tsx`, `frontend/src/lib/financial-types.ts`, `frontend/src/lib/financial-utils.ts`, `backend/app/routes.py`.

## Naming conventions

- Follow the existing naming patterns for similar files and symbols: kebab-case frontend filenames (for example, `dashboard-header.tsx` and `financial-utils.ts`); PascalCase React component and props-interface names (for example, `DashboardHeader` and `KPIRowProps`); and camelCase frontend functions (for example, `computeMonthlyData`).
- Use snake_case for backend functions (for example, `filter_movements_by_date`) and PascalCase for Pydantic model classes (for example, `FinancialMovement`).

Evidence: `frontend/src/components/dashboard/dashboard-header.tsx`, `frontend/src/components/dashboard/kpi-row.tsx`, `frontend/src/lib/financial-utils.ts`, `backend/app/routes.py`.

## Frontend conventions

- Use the configured `@/` alias for imports across frontend source areas. It maps to `frontend/src/` in `frontend/tsconfig.app.json`; `frontend/src/App.tsx` and dashboard components use it. Preserve existing relative imports for sibling modules and colocated tests, as in `frontend/src/components/dashboard/kpi-row.tsx` and `frontend/src/lib/financial-utils.test.ts`.
- When combining Tailwind class names, reuse `cn` from `frontend/src/lib/utils.ts` where appropriate. Existing uses include `frontend/src/components/dashboard/kpi-card.tsx` and `frontend/src/components/ui/card.tsx`.
- Preserve the current component organization and composition: dashboard views are composed from components under `frontend/src/components/dashboard/`, with shared primitives under `frontend/src/components/ui/`.
- Follow the existing typed function-component and data-flow patterns: component props are described with interfaces, `App.tsx` owns the dashboard fetch and loading/error state, calculations and formatters are in `frontend/src/lib/financial-utils.ts`, and dashboard components receive data through props.

Evidence: `frontend/tsconfig.app.json`, `frontend/src/App.tsx`, `frontend/src/components/dashboard/kpi-row.tsx`, `frontend/src/components/dashboard/kpi-card.tsx`, `frontend/src/components/ui/card.tsx`, `frontend/src/lib/utils.ts`, `frontend/src/lib/financial-utils.ts`.

## API contract consistency

- Before changing financial movement fields or an API response, inspect the corresponding Pydantic model in `backend/app/routes.py` and frontend type in `frontend/src/lib/financial-types.ts`.
- Keep corresponding field names and expected data types consistent. Check and update affected consumers, including `frontend/src/App.tsx`, `frontend/src/lib/financial-utils.ts`, and the dashboard components, when a contract changes.
- Follow the existing response models and types; do not introduce a new API contract without an explicit requirement.

Evidence: `backend/app/routes.py` (`FinancialMovement` and endpoint response models), `frontend/src/lib/financial-types.ts` (`FinancialMovement`), `frontend/src/App.tsx`, `frontend/src/lib/financial-utils.ts`.

## Testing conventions

- Use Vitest for frontend tests. Follow the existing colocated `*.test.ts` pattern in `frontend/src/lib/financial-utils.test.ts`.
- Use pytest for backend tests. Follow the `test_*.py` pattern under `backend/tests/`, as in `backend/tests/test_routes.py`.
- Add or update the relevant tests when changing existing functionality, using the existing framework and test organization.
- Use the available test commands: run frontend tests with `npm test` from `frontend/` (`vitest run`). The verified backend Compose test command is `docker compose exec -T backend pytest -q` when the Compose services are running.

Evidence: `frontend/package.json` (`test` script), `frontend/src/lib/financial-utils.test.ts`, `backend/requirements.txt` (`pytest`), `backend/tests/test_routes.py`, `docs/verification.md` (verified test commands).
