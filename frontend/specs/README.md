# Financial Dashboard Frontend Specifications

**Version:** 1.0  
**Status:** Complete and Verified  
**Last Updated:** 2026-12-04

This directory contains the TypeScript type definitions and component specifications for three new features in the financial dashboard. All types and endpoints have been verified against the live OpenAPI documentation (`GET /docs`).

---

## Table of Contents

1. [File Inventory](#file-inventory)
2. [Feature 1: Date Range Filter](#feature-1-date-range-filter)
3. [Feature 2: Anomaly Alerts Table](#feature-2-anomaly-alerts-table)
4. [Feature 3: B2B vs B2C Comparison](#feature-3-b2b-vs-b2c-comparison)
5. [Type Usage Guide](#type-usage-guide)
6. [Integration Notes](#integration-notes)

---

## File Inventory

- **`api-types.ts`** – Response type interfaces for all API endpoints
- **`param-types.ts`** – Query parameter type definitions
- **`components.md`** – Component-level specifications for each feature
- **`README.md`** – This file; data contract and integration guide

---

## Feature 1: Date Range Filter

### Purpose
Add date range filtering to the home dashboard. Users provide optional start and end dates to focus on specific periods. When dates are omitted, the dashboard shows all available data.

### API Endpoints

#### GET `/api/metrics/facets`
**Purpose:** Retrieve available date boundaries and filter options  
**Query Parameters:** None  
**Response Type:** `MetricsFacets`

```typescript
// Response structure (from api-types.ts)
interface MetricsFacets {
  operation_types: OperationType[];     // ["income", "outcome"]
  business_types: BusinessType[];       // ["B2B", "B2C"]
  categories: Category[];               // Available categories
  min_date: string;                     // ISO date (YYYY-MM-DD)
  max_date: string;                     // ISO date (YYYY-MM-DD)
}
```

#### GET `/api/metrics` (with date filtering)
**Purpose:** Fetch financial movements with optional date filtering  
**Query Parameters:** Defined in `MetricsParams`

```typescript
interface MetricsParams extends DateRangeFilter {
  category?: Category;
  operation_type?: OperationType;
}

interface DateRangeFilter {
  start_date?: string;    // ISO date (YYYY-MM-DD), optional
  end_date?: string;      // ISO date (YYYY-MM-DD), optional
}
```

**Valid Values:**
- `start_date`, `end_date`: ISO format YYYY-MM-DD (e.g., "2026-01-15")
- Both fields optional and independent (can use one without the other)
- No validation on order (API returns empty if start > end)

**Response Type:** `FinancialMovement[]`

```typescript
interface FinancialMovement {
  create_date: string;        // ISO date
  amount: number;             // Transaction amount
  operation_type: OperationType;    // "income" | "outcome"
  category: Category;         // Transaction category
  business_type: BusinessType;      // "B2B" | "B2C"
}
```

### Component Architecture

**Main Component:** `DateRangeFilter`  
**Child Components:** `DateInput` (start), `DateInput` (end), `DateDisplay` (reference range)

**Props Interface:**
```typescript
interface DateRangeFilterProps {
  startDate?: string;                    // Current start date value
  endDate?: string;                      // Current end date value
  minDate: string;                       // From facets.min_date
  maxDate: string;                       // From facets.max_date
  onDateChange: (start?: string, end?: string) => void;
  loading?: boolean;
  error?: string | null;
}
```

### User Interactions & Rendering

**Initial Load:**
1. Fetch facets to get min/max date boundaries
2. Display both date inputs (empty)
3. Show date range reference: "Data available from [min_date] to [max_date]"

**When User Changes Dates:**
1. Apply changes immediately (no "submit" button required)
2. Refetch all dependent data with new filters
3. Show loading state during refetch

**Conditional Rendering:**
- If facets loading: Show skeleton loaders
- If facets error: Show error message with retry button
- If dates are invalid (start > end): Show warning, do not apply filters
- If user enters date outside min/max: Show warning but allow submission

### Edge Cases

**Edge Case 1: Single date input**
- User provides only start_date (no end_date)
- Expected: Filter shows all data from start_date to present
- UI shows: "From [start_date] onwards" in reference text
- No error or rejection

**Edge Case 2: Dates with no data**
- User selects date range with zero transactions
- Expected: Empty state in dependent components (charts, tables)
- UI shows: "No data available for this date range" message
- Charts render empty; tables show explicit empty state

**Edge Case 3: Invalid date format**
- User enters malformed date (e.g., "2026/01/15" instead of "2026-01-15")
- Expected: Input rejects format via HTML5 `type="date"` validation
- UI shows: Browser's native date input validation message
- No API call made

---

## Feature 2: Anomaly Alerts Table

### Purpose
Display a table of periods with expense spikes (anomalies). Users can configure sensitivity via a threshold parameter (default 0.3). The table respects the date range filter from Feature 1.

### API Endpoints

#### GET `/api/metrics/alerts`
**Purpose:** Retrieve periods with expense increases exceeding threshold  
**Query Parameters:** Defined in `AlertsParams`

```typescript
interface AlertsParams extends DateRangeFilter {
  threshold?: number;    // Ratio between 0.01 and 1.0, default 0.3
  group_by?: GroupBy;    // "day" | "week" | "month", default "month"
}

type GroupBy = "day" | "week" | "month";
```

**Parameter Constraints:**
- `threshold`: Number, range [0.01, 1.0], default 0.3
  - 0.3 = 30% increase triggers alert
  - 0.01 = 1% increase (sensitive)
  - 1.0 = 100% increase (selective)
- `group_by`: Time grouping for aggregation
  - "day": Daily alerts
  - "week": Weekly alerts (default is "month")
  - "month": Monthly alerts
- `start_date`, `end_date`: Optional date range (from Feature 1)

**Response Type:** `MetricsAlert[]`

```typescript
interface MetricsAlert {
  period: string;              // Format depends on group_by
                               // "2026-01" (month), "2026-W01" (week), "2026-01-15" (day)
  outcome_total: number;       // Total expenses for period
  baseline_average: number;    // Rolling average of previous periods
  increase_ratio: number;      // (outcome_total - baseline) / baseline
}
```

### Component Architecture

**Main Component:** `AnomaliesTable`  
**Child Components:** `ThresholdControl`, `TableRow`, `EmptyState`

**Props Interface:**
```typescript
interface AnomaliesTableProps {
  threshold: number;                // Current threshold (0.01–1.0)
  groupBy: GroupBy;                 // "day" | "week" | "month"
  onThresholdChange: (t: number) => void;
  onGroupByChange: (g: GroupBy) => void;
  
  alerts: MetricsAlert[];           // Data from API
  loading: boolean;
  error?: string | null;
  
  startDate?: string;               // From Feature 1 filter
  endDate?: string;                 // From Feature 1 filter
}
```

**Table Columns:**
1. **Period** – From `MetricsAlert.period` (formatted based on group_by)
2. **Recorded Outcome** – From `MetricsAlert.outcome_total` (formatted currency)
3. **Baseline (3-Period Avg)** – From `MetricsAlert.baseline_average` (formatted currency)
4. **Increase %** – Calculated from `increase_ratio * 100`, e.g., "32.5%"

### User Interactions & Rendering

**Initial Load:**
1. Set threshold to default (0.3)
2. Fetch alerts with current threshold and date range
3. Render table with results

**When Threshold Changes:**
1. Debounce input (wait 300ms after user stops typing)
2. Refetch alerts with new threshold
3. Show loading state
4. Update table with new results

**When Date Range Changes (Feature 1):**
1. Automatically refetch alerts with new date range
2. Show loading state
3. Update table

**Conditional Rendering:**
- If loading: Show skeleton rows (5 rows)
- If error: Show error message with retry button
- If alerts.length === 0: Show empty state (see edge case below)
- If valid data: Show table with all alerts

### Empty State Specification

When no alerts match the threshold, show explicit message:

```
📊 No anomalies detected

No expense spikes exceeded your threshold of 30%.
Try lowering the threshold to catch smaller increases.
```

**NOT:** Hidden or blank section. Always visible.

### Edge Cases

**Edge Case 1: Threshold too high (no alerts)**
- User sets threshold to 0.95 (95% increase required)
- Expected: Most periods don't trigger; alert count = 0
- UI shows: Empty state message (see above)
- Recommendation text: "Try lowering the threshold to catch smaller increases"

**Edge Case 2: First period has no baseline**
- Anomalies detected starting from second period
- First period requires prior data for baseline calculation
- Expected: No alert for first period; alerts begin from period 2
- UI shows: Table starts with period 2 (or later), never shows period 1

**Edge Case 3: Date range produces only one period**
- User selects narrow date range (e.g., one week in "week" grouping)
- One period has no prior baseline
- Expected: Empty results (zero alerts)
- UI shows: Empty state message

---

## Feature 3: B2B vs B2C Comparison

### Purpose
Create a new page showing top income categories for B2B and B2C business lines side by side, with a visual comparison chart below. Users can filter by date range.

### API Endpoints

#### GET `/api/metrics/facets`
**Purpose:** Retrieve available categories and date boundaries  
**Response Type:** `MetricsFacets` (same as Feature 1)

#### GET `/api/metrics/categories/top`
**Purpose:** Fetch top N categories by total amount for a business type  
**Query Parameters:** Defined in `TopCategoriesParams`

```typescript
interface TopCategoriesParams extends DateRangeFilter {
  operation_type: OperationType;    // "income" (required for this feature)
  limit?: number;                   // 1–20, default 5
  business_type: BusinessType;      // "B2B" | "B2C"
}

type OperationType = "income" | "outcome";
type BusinessType = "B2B" | "B2C";
```

**Parameter Constraints:**
- `operation_type`: "income" (fixed for Feature 3)
- `business_type`: "B2B" or "B2C" (determines which group's data)
- `limit`: Integer 1–20, default 5 (top N categories)
- `start_date`, `end_date`: Optional date range filter

**Response Type:** `TopCategoryItem[]`

```typescript
interface TopCategoryItem {
  category: Category;              // e.g., "sales", "others"
  operation_type: OperationType;   // Echoes request parameter
  total_amount: number;            // Total income for this category
}
```

**Note:** Categories are sorted descending by `total_amount`.

### Component Architecture

**Main Component:** `B2BvsB2CComparison`  
**Child Components:**
- `DateRangeSelector` (for Feature 3-specific filtering)
- `CategoryTable` (B2B side, B2C side)
- `ComparisonChart` (visual B2B vs B2C comparison)
- `EmptyState` (per business type)

**Props Interface:**
```typescript
interface B2BvsB2CComparisonProps {
  startDate?: string;
  endDate?: string;
  onDateChange: (start?: string, end?: string) => void;
  
  b2bCategories: TopCategoryItem[];
  b2cCategories: TopCategoryItem[];
  
  b2bTotal: number;               // Sum of all B2B category amounts
  b2cTotal: number;               // Sum of all B2C category amounts
  
  loading: boolean;
  error?: string | null;
}

interface CategoryTableProps {
  categories: TopCategoryItem[];
  businessType: "B2B" | "B2C";
  total: number;                  // For calculating percentages
  loading: boolean;
  emptyMessage?: string;
}
```

**Table Columns (per business type):**
1. **Category** – From `TopCategoryItem.category`
2. **Total Income** – From `TopCategoryItem.total_amount` (formatted currency)
3. **% of Group** – Calculated: `(total_amount / total) * 100`

**Chart:**
- Bar or column chart comparing B2B total vs B2C total
- X-axis: Business type ("B2B", "B2C")
- Y-axis: Total income (currency)
- Updated when date range changes

### User Interactions & Rendering

**Initial Load:**
1. Fetch facets for date boundaries
2. Fetch top 5 income categories for B2B (operation_type=income, business_type=B2B, limit=5)
3. Fetch top 5 income categories for B2C (operation_type=income, business_type=B2C, limit=5)
4. Render two side-by-side tables
5. Render comparison chart

**When Date Range Changes:**
1. Refetch both B2B and B2C category lists
2. Recalculate totals
3. Update tables and chart

**Conditional Rendering:**
- If loading: Show skeleton tables and chart
- If error: Show error message with retry
- If B2B categories empty: Show "No B2B income data for this period"
- If B2C categories empty: Show "No B2C income data for this period"
- If both empty: Show single message "No income data available"

### Empty State Specification

**Single Business Type Empty:**
```
No B2B income categories found

There are no income transactions for B2B in this date range.
Try adjusting the date range or selecting all data.
```

**Both Business Types Empty:**
```
No income data available

There are no income transactions in the selected date range.
Try adjusting the date range or selecting all data.
```

### Edge Cases

**Edge Case 1: Limited categories in dataset**
- Dataset has only 2 income categories ("sales", "others")
- User requests limit=5
- Expected: Returns 2 categories (all available), not 5
- UI shows: Table with 2 rows; no padding or placeholders
- Percentage calculation: 2 items sum to 100%

**Edge Case 2: B2B has data, B2C doesn't**
- Date range selected where B2B generated income, B2C didn't
- Expected: B2B table shows categories; B2C table is empty
- UI shows: B2B table on left, "No B2C income" message on right
- Chart shows: B2B bar with amount; B2C bar at zero

**Edge Case 3: Date range produces zero income**
- Selected period had only expenses (outcome), no income
- Expected: Both tables empty; chart shows zero
- UI shows: "No income data available" message across both sections
- Chart: Both bars at zero (or chart hidden)

---

## Type Usage Guide

### Importing Types

All types are defined in `api-types.ts` and `param-types.ts`:

```typescript
// Response types
import type {
  FinancialMovement,
  MetricsFacets,
  MetricsAlert,
  TopCategoryItem,
} from './api-types';

// Parameter types
import type {
  DateRangeFilter,
  MetricsParams,
  AlertsParams,
  TopCategoriesParams,
} from './param-types';

// Enums
import type {
  OperationType,    // "income" | "outcome"
  BusinessType,     // "B2B" | "B2C"
  Category,         // union of category strings
  GroupBy,          // "day" | "week" | "month"
} from './api-types';
```

### Type Verification

All types verified against OpenAPI schema at `GET /docs`:
- ✅ Response field names match backend Pydantic models
- ✅ Parameter constraints match Query validators
- ✅ Enum values match allowed values in schema
- ✅ Date format confirmed as YYYY-MM-DD (ISO 8601)

---

## Integration Notes

### Date Format
- All dates sent to API as ISO 8601: `YYYY-MM-DD`
- All dates received from API as ISO 8601: `YYYY-MM-DD`
- Use HTML5 `type="date"` input for browser-native formatting

### API Response Pagination
- None of the endpoints return paginated responses
- All results returned in single response array

### Error Handling
- If API returns HTTP error, show error message to user
- Include retry button in error state
- Do not cache failed responses

### Loading States
- Show skeleton loaders while fetching
- Do not show stale data during refetch
- Disable user inputs during loading

### Data Refresh
- Feature 1 date change → refetch Features 2 and 3
- Feature 2 threshold change → refetch Feature 2 only
- Feature 3 date change → refetch Feature 3 only

### TypeScript Compilation
Verify types compile without errors:
```bash
npx tsc --noEmit
```

Expected output: No errors (exit code 0)

---

## Implementation Checklist

- [ ] Import all types from `api-types.ts` and `param-types.ts`
- [ ] Feature 1: Date range inputs with facets-driven boundaries
- [ ] Feature 1: Conditional rendering for loading/error/empty states
- [ ] Feature 1: Handle single-date-input (optional end date)
- [ ] Feature 2: Threshold control (0.01–1.0 range)
- [ ] Feature 2: Anomaly table with explicit empty state
- [ ] Feature 2: Respect date range from Feature 1
- [ ] Feature 2: Debounce threshold changes
- [ ] Feature 3: Side-by-side category tables (B2B/B2C)
- [ ] Feature 3: Percentage calculation (amount / total * 100)
- [ ] Feature 3: Comparison chart
- [ ] Feature 3: Handle empty category lists per business type
- [ ] Feature 3: Filter by date range
- [ ] All features: Show loading skeletons
- [ ] All features: Show error messages with retry
- [ ] All features: Explicit empty states (not hidden)
- [ ] TypeScript compilation passes (`npx tsc --noEmit`)

---

## References

- **OpenAPI Documentation:** `GET /docs` (live at backend service)
- **Type Definitions:** `frontend/specs/api-types.ts`
- **Parameter Types:** `frontend/specs/param-types.ts`
- **Component Specifications:** `frontend/specs/components.md`
- **Backend Implementation:** `backend/app/routes.py`

---

## Verification Evidence

All endpoints, response structures, and parameter constraints verified against:
- ✅ FastAPI OpenAPI schema (`/docs`)
- ✅ Pydantic response models in backend
- ✅ Live API responses during exploration

No field names, parameter types, or enum values are invented; all are traceable to live API evidence.

