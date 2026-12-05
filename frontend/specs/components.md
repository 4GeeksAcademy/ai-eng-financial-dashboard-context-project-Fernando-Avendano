# Component Specifications - Financial Dashboard

**Document Version:** 1.0  
**Last Updated:** 2026-12-04  
**Status:** Specification (no implementation)

This document specifies three feature areas for the financial dashboard frontend:
1. Dynamic date range and filtering
2. Anomaly alerts  
3. B2B/B2C top income category analysis

Each feature describes component responsibilities, props, data requirements, user interactions, and states without implementing React components or API calls.

---

## Feature 1: Dynamic Date Range and Filtering

### Purpose
Enable users to filter and explore financial data across multiple dimensions: time periods, operation types, and categories. This feature populates filter controls with available values from the backend and applies selected filters to data queries.

### Component Hierarchy

```
FilterPanel (container)
  ├── DateRangeFilter (component)
  │   ├── StartDateInput (component)
  │   └── EndDateInput (component)
  ├── OperationTypeFilter (component)
  │   └── OperationTypeSelect (component)
  └── CategoryFilter (component)
      └── CategorySelect (component)
```

### Component Specifications

#### FilterPanel (Container)

**Responsibility**
- Manage filter state (start_date, end_date, operation_type, category)
- Fetch facets from `/api/metrics/facets` on mount to populate dropdown options
- Handle filter changes and pass updated filters to parent (App)
- Coordinate validation and conditional rendering of filter components
- Display loading state while facets are loading
- Display error state if facets fetch fails

**Props**
```typescript
interface FilterPanelProps {
  // Current filter values (passed from parent)
  filters: {
    start_date?: string;        // ISO date YYYY-MM-DD or undefined
    end_date?: string;          // ISO date YYYY-MM-DD or undefined
    operation_type?: OperationType;  // "income" | "outcome" or undefined
    category?: Category;         // specific category or undefined
  };

  // Callback when filters change
  onFiltersChange: (newFilters: Partial<typeof filters>) => void;

  // Available facet data (from /api/metrics/facets response)
  facets?: MetricsFacets;

  // Loading state while fetching facets
  facetsLoading?: boolean;

  // Error message if facets fetch failed
  facetsError?: string | null;
}
```

**Data Requirements**
- **On Mount:** Fetch `/api/metrics/facets` (no parameters)
- **Response Used For:**
  - Populate operation_types dropdown with facets.operation_types
  - Populate business_types dropdown with facets.business_types
  - Populate categories dropdown with facets.categories
  - Set date input min/max bounds to facets.min_date and facets.max_date
- **Note on Date Bounds:** facets.min_date and facets.max_date represent the actual data range in the dataset. These are informational; they are not enforced API validation constraints. Users can request dates outside this range, and the API will return empty results rather than error.

**User Interactions**
- User selects start_date → Update state, trigger parent callback
- User selects end_date → Update state, trigger parent callback
- User selects operation_type → Update state, trigger parent callback
- User selects category → Update state, trigger parent callback
- User clicks "Clear Filters" → Reset all to undefined
- User clicks "Apply Filters" → Trigger parent callback with current state

**Conditional Rendering**
- If facetsLoading = true: Show loading skeletons for each filter
- If facetsError: Show error message with retry button
- If operation_types.length === 1: Show operation_type as readonly or badge (not dropdown)
- If categories.length === 0: Show "No categories available" and disable category filter
- If category is selected and not in facets.categories: Show warning and clear selection

**States**
- **Loading:** Display skeleton placeholders for all filters; disable Apply button
- **Error:** Display error message with retry action
- **Empty:** If no facets returned, show disabled filters with "No data" message
- **Valid:** All filter controls populated and interactive

**Validation & Edge Cases**
- start_date must not be after end_date (validate on Apply)
- If start_date > end_date, show error and don't trigger parent callback
- Dates must be within [facets.min_date, facets.max_date]
- If user selects date outside range, show warning
- Clearing one date should not auto-clear the other

#### DateRangeFilter (Component)

**Responsibility**
- Render two date input fields (start and end)
- Validate that start_date ≤ end_date
- Provide visual feedback when date range is invalid

**Props**
```typescript
interface DateRangeFilterProps {
  startDate?: string;  // ISO date or undefined
  endDate?: string;    // ISO date or undefined
  minDate: string;     // Facets.min_date (ISO date)
  maxDate: string;     // Facets.max_date (ISO date)
  onStartDateChange: (date: string | undefined) => void;
  onEndDateChange: (date: string | undefined) => void;
  disabled?: boolean;
  error?: string;      // Error message if dates invalid
}
```

**User Interactions**
- User enters date in start_date input → Call onStartDateChange
- User clears start_date input → Call onStartDateChange(undefined)
- User enters date in end_date input → Call onEndDateChange
- User clears end_date input → Call onEndDateChange(undefined)

**Conditional Rendering**
- If startDate > endDate: Highlight endDate input with error color
- If error prop: Display error message below date range
- If disabled: Gray out inputs and disable interaction

#### OperationTypeFilter (Component)

**Responsibility**
- Render dropdown or radio buttons for operation_type selection
- Display only if operation_types from facets contains multiple values

**Props**
```typescript
interface OperationTypeFilterProps {
  value?: OperationType;
  options: OperationType[];  // From facets.operation_types
  onChange: (type: OperationType | undefined) => void;
  disabled?: boolean;
}
```

**Conditional Rendering**
- If options.length === 1: Render as read-only badge
- If options.length > 1: Render as dropdown
- If disabled: Gray out control

#### CategoryFilter (Component)

**Responsibility**
- Render dropdown for category selection
- Display only if categories available

**Props**
```typescript
interface CategoryFilterProps {
  value?: Category;
  options: Category[];  // From facets.categories
  onChange: (category: Category | undefined) => void;
  disabled?: boolean;
  error?: string;
}
```

**Conditional Rendering**
- If options.length === 0: Show "No categories" and disable
- If error: Display error below dropdown

---

## Feature 2: Anomaly Alerts

### Purpose
Display expense anomalies (cost spikes) to alert users when spending exceeds a configurable threshold above rolling baseline. Users can adjust the sensitivity threshold and time period grouping.

### Component Hierarchy

```
AlertsPanel (container)
  ├── AlertsControls (component)
  │   ├── ThresholdSlider (component)
  │   └── GroupBySelect (component)
  └── AlertsList (component)
      ├── AlertItem (component)
      │   ├── AlertBadge (component)
      │   └── AlertMetrics (component)
      └── EmptyState (component)
```

### Component Specifications

#### AlertsPanel (Container)

**Responsibility**
- Manage alerts state (threshold, group_by, filters)
- Fetch alerts from `/api/metrics/alerts` based on current parameters
- Handle threshold and grouping changes
- Display alerts data or empty/error states
- Support optional date range and business_type filtering

**Props**
```typescript
interface AlertsPanelProps {
  // Current filter state (from parent)
  dateRange?: {
    start_date?: string;
    end_date?: string;
  };
  businessType?: BusinessType;  // "B2B" | "B2C" or undefined

  // Current alert configuration
  threshold: number;  // Default: 0.3 (30%)
  group_by: GroupBy;  // "day" | "week" | "month", default: "month"

  // Callbacks
  onThresholdChange: (threshold: number) => void;
  onGroupByChange: (groupBy: GroupBy) => void;

  // Data and state (from API)
  alerts?: MetricsAlert[];
  loading?: boolean;
  error?: string | null;
}
```

**Data Requirements**
- **API Call:** GET `/api/metrics/alerts`
- **Query Parameters:**
  - `threshold` (from state, default 0.3)
  - `group_by` (from state, default "month")
  - `start_date` (optional, from parent filters)
  - `end_date` (optional, from parent filters)
  - `business_type` (optional, from parent context)
- **Response:** Array of MetricsAlert
  ```typescript
  {
    period: string,           // Format depends on group_by
    outcome_total: number,    // Total expenses for period
    baseline_average: number, // Rolling average from prior periods
    increase_ratio: number    // (outcome - baseline) / baseline
  }
  ```

**User Interactions**
- User adjusts threshold slider → Call onThresholdChange(newThreshold)
- User changes group_by → Call onGroupByChange(newGroupBy)
- User selects date range (parent component) → Refetch alerts with new dates
- User selects business_type (parent component) → Refetch alerts with new business_type

**Conditional Rendering**
- If loading: Show loading state (skeleton cards for alerts)
- If error: Show error message with retry button
- If alerts.length === 0: Show empty state ("No alerts found")
- If threshold too low (e.g., 0.0): Show warning "Showing all periods with increases"
- If date range produces no data: Show "No data for selected range"

**States**
- **Loading:** Display skeleton alert cards; disable controls
- **Error:** Display error message with cause and retry action
- **Empty:** "No alerts detected for current filters" with explanation
- **Valid:** Display alerts sorted by increase_ratio descending

**Validation & Edge Cases**
- threshold must be >= 0 (non-negative)
- threshold > 1.0 is valid but unusual (100%+ increase)
- If threshold = 0: Show all periods with positive increase_ratio
- Alerts returned only for periods > first period (baseline needs prior data)
- Empty result is normal if expense increases are mild

#### AlertsControls (Component)

**Responsibility**
- Render threshold slider and group_by select
- Display current values
- Provide visual feedback on threshold level

**Props**
```typescript
interface AlertsControlsProps {
  threshold: number;
  group_by: GroupBy;
  onThresholdChange: (threshold: number) => void;
  onGroupByChange: (groupBy: GroupBy) => void;
  disabled?: boolean;
}
```

**User Interactions**
- User moves threshold slider → Call onThresholdChange
- User selects group_by option → Call onGroupByChange

**Conditional Rendering**
- If threshold < 0.1: Show "High sensitivity" label
- If threshold > 1.0: Show "Low sensitivity" label
- If disabled: Gray out all controls

#### ThresholdSlider (Component)

**Responsibility**
- Render slider input for threshold value
- Display current value as percentage

**Props**
```typescript
interface ThresholdSliderProps {
  value: number;
  min?: number;        // Default: 0 (API minimum)
  max?: number;        // Default: 2.0 (proposed UI constraint; API has no upper limit)
  step?: number;       // Default: 0.05 (UI design decision)
  onChange: (value: number) => void;
  disabled?: boolean;
}
```

**API Constraints**
- Minimum: 0 (API enforces `ge=0`; threshold=0 alerts on any increase)
- Maximum: No API-enforced upper limit

**UI Design Decisions**
- Proposed slider maximum: 2.0 (200% increase) for UI usability; developers may adjust
- Step: 0.05 (5% increments) for slider granularity

#### GroupBySelect (Component)

**Responsibility**
- Render dropdown for time period grouping

**Props**
```typescript
interface GroupBySelectProps {
  value: GroupBy;  // "day" | "week" | "month"
  onChange: (groupBy: GroupBy) => void;
  disabled?: boolean;
}
```

**Options**
- "day": Show daily anomalies (most granular)
- "week": Show weekly anomalies
- "month": Show monthly anomalies (default, coarsest)

#### AlertsList (Component)

**Responsibility**
- Render list of alerts sorted by severity
- Display empty state if no alerts

**Props**
```typescript
interface AlertsListProps {
  alerts: MetricsAlert[];
  loading?: boolean;
}
```

**Sorting**
- Primary: increase_ratio descending (highest spike first)
- Secondary: period descending (most recent first)

#### AlertItem (Component)

**Responsibility**
- Render individual alert with metrics
- Show period, outcome, baseline, and increase ratio
- Highlight severity visually

**Props**
```typescript
interface AlertItemProps {
  alert: MetricsAlert;
  highlight?: boolean;  // True if highest ratio alert
}
```

**Conditional Rendering**
- If increase_ratio > 0.5 (>50% over baseline): Show red-colored presentation (proposed as "Critical")
- If increase_ratio > 0.3 (>30% over baseline): Show yellow-colored presentation (proposed as "Warning")
- If increase_ratio > 0.0: Show blue-colored presentation (proposed as "Notice")
- **Note:** Backend returns only `increase_ratio`; severity level classification is a proposed frontend presentation rule, not a backend feature.

---

## Feature 3: B2B/B2C Top Income Category Analysis

### Purpose
Display top income categories segmented by business type (B2B vs B2C), enabling comparison of revenue patterns across customer segments. Users can filter by date range and select number of categories to display.

### Component Hierarchy

```
IncomeAnalysisPanel (container)
  ├── IncomeAnalysisControls (component)
  │   ├── BusinessTypeSelector (component)
  │   └── LimitSelector (component)
  ├── TopCategoriesComparison (component)
  │   ├── B2BTopCategories (component)
  │   │   └── CategoryCard (component)
  │   └── B2CTopCategories (component)
  │       └── CategoryCard (component)
  └── EmptyState (component)
```

### Component Specifications

#### IncomeAnalysisPanel (Container)

**Responsibility**
- Manage income analysis state (business_type, limit)
- Fetch top income categories for selected business type from `/api/metrics/categories/top`
- Handle business type and limit selection
- Display category data or empty/error states
- Support optional date range filtering

**Props**
```typescript
interface IncomeAnalysisPanelProps {
  // Date range from parent filters
  dateRange?: {
    start_date?: string;
    end_date?: string;
  };

  // Current analysis configuration
  businessType?: BusinessType;  // "B2B" | "B2C" or undefined for both
  limit: number;                // 1-20, default: 5

  // Callbacks
  onBusinessTypeChange: (type: BusinessType | undefined) => void;
  onLimitChange: (limit: number) => void;

  // Data and state (from API)
  b2bCategories?: TopCategoryItem[];
  b2cCategories?: TopCategoryItem[];
  loading?: boolean;
  error?: string | null;
}
```

**Data Requirements**
- **API Call 1:** GET `/api/metrics/categories/top?operation_type=income&business_type=B2B`
  - Query Parameters:
    - `operation_type`: "income" (fixed, not configurable)
    - `limit` (from state, default 5)
    - `business_type`: "B2B"
    - `start_date` (optional, from parent filters)
    - `end_date` (optional, from parent filters)
  - Response: Array of TopCategoryItem for B2B income

- **API Call 2:** GET `/api/metrics/categories/top?operation_type=income&business_type=B2C`
  - Query Parameters:
    - `operation_type`: "income" (fixed, not configurable)
    - `limit` (from state, default 5)
    - `business_type`: "B2C"
    - `start_date` (optional, from parent filters)
    - `end_date` (optional, from parent filters)
  - Response: Array of TopCategoryItem for B2C income

- **Note:** Income has only 2 categories ("sales" ~90%, "others" ~10%) in the current synthetic dataset (seed=42). This is data-dependent, not an API constraint. The endpoint supports arbitrary category distributions; always treat the returned list as the authoritative top categories for the requested operation_type, regardless of count.

**User Interactions**
- User selects business_type (B2B, B2C, or "Both") → Call onBusinessTypeChange
  - If "B2B": Fetch only B2B data
  - If "B2C": Fetch only B2C data
  - If "Both": Fetch both and display side-by-side
- User adjusts limit slider (1-20) → Call onLimitChange
- User selects date range (parent component) → Refetch data with new dates

**Conditional Rendering**
- If loading: Show loading state (skeleton cards for categories)
- If error: Show error message with retry button
- If businessType === undefined: Display both B2B and B2C columns
- If businessType === "B2B": Display only B2B column
- If businessType === "B2C": Display only B2C column
- If categories.length === 0 for a type: Show "No income data" for that type
- If limit > available categories: Show available items (e.g., limit=5 but only 2 income categories)

**States**
- **Loading:** Display skeleton category cards; disable controls
- **Error:** Display error message with cause and retry action
- **Empty:** "No income categories found for selected filters"
- **Valid:** Display top categories with amounts and percentages

**Validation & Edge Cases**
- limit must be integer between 1 and 20
- If limit is 0 or negative: Set to 1
- If limit > 20: Set to 20
- Income categories are limited (only "sales" and "others"), so 2 items is realistic
- If both business types selected and both have 0 results: Show single "No data" message
- If date range produces no income: Show "No income transactions in range"

#### IncomeAnalysisControls (Component)

**Responsibility**
- Render business type selector and limit slider
- Display current configuration
- Provide visual feedback on selections

**Props**
```typescript
interface IncomeAnalysisControlsProps {
  businessType?: BusinessType;  // undefined = "Both"
  limit: number;                 // 1-20
  onBusinessTypeChange: (type: BusinessType | undefined) => void;
  onLimitChange: (limit: number) => void;
  disabled?: boolean;
}
```

**User Interactions**
- User clicks "Both" button → Call onBusinessTypeChange(undefined)
- User clicks "B2B" button → Call onBusinessTypeChange("B2B")
- User clicks "B2C" button → Call onBusinessTypeChange("B2C")
- User adjusts limit slider → Call onLimitChange(newLimit)

**Conditional Rendering**
- Highlight selected business type button with accent color
- If disabled: Gray out all controls

#### BusinessTypeSelector (Component)

**Responsibility**
- Render three buttons: "Both", "B2B", "B2C"
- Show selected state

**Props**
```typescript
interface BusinessTypeSelectorProps {
  value?: BusinessType;  // undefined = "Both"
  onChange: (type: BusinessType | undefined) => void;
  disabled?: boolean;
}
```

#### LimitSelector (Component)

**Responsibility**
- Render slider for category count limit
- Display current value

**Props**
```typescript
interface LimitSelectorProps {
  value: number;  // 1-20
  onChange: (limit: number) => void;
  disabled?: boolean;
  min?: number;        // Default: 1
  max?: number;        // Default: 20
  step?: number;       // Default: 1
}
```

#### TopCategoriesComparison (Component)

**Responsibility**
- Display top categories side-by-side (B2B vs B2C)
- Or single column if one business type selected

**Props**
```typescript
interface TopCategoriesComparisonProps {
  b2bCategories?: TopCategoryItem[];
  b2cCategories?: TopCategoryItem[];
  businessType?: BusinessType;  // undefined = show both
  loading?: boolean;
}
```

**Layout**
- If businessType undefined: Two columns (B2B left, B2C right)
- If businessType === "B2B": Single column (B2B)
- If businessType === "B2C": Single column (B2C)

**Conditional Rendering**
- If b2bCategories.length === 0: Show "No B2B income" placeholder
- If b2cCategories.length === 0: Show "No B2C income" placeholder
- If both empty: Show single "No income data" message

#### CategoryCard (Component)

**Responsibility**
- Render individual category with amount and rank
- Display category amount in currency units
- Provide visual comparison between categories (via size/color)
- Use consistent styling for category badges

**Props**
```typescript
interface CategoryCardProps {
  category: TopCategoryItem;
  rank: number;              // 1, 2, 3, etc.
  businessType: BusinessType;  // For styling/context
}
```

**Display**
- Rank badge (1st, 2nd, 3rd)
- Category name
- Amount (formatted currency)
- Visual bar or gradient showing relative size compared to other categories returned
- **Note on Percentages:** The `/api/metrics/categories/top` endpoint returns top N categories but does not provide the total income denominator needed to calculate accurate percentages. If percentage display is desired, the component must either:
  1. Sum the returned category amounts and use that as the denominator (shows percentage within returned results only, not actual portfolio percentage)
  2. Fetch total income from a separate endpoint and calculate percentages
  3. Display amounts only without percentages

---

## Cross-Feature Considerations

### State Management
- Filters (date range, operation_type, category) should live in App or top-level component
- Each feature panel manages its own configuration (threshold, limit, grouping)
- Coordinate updates so changing parent filters triggers data refetches

### API Contract Consistency
- **Date Format:** All dates are ISO format (YYYY-MM-DD)
- **Business Type Not on Base Endpoint:** `/api/metrics` does not support business_type; use feature-specific endpoints
- **Date Independence:** start_date and end_date are optional and independent (one can be used without the other)
- **Null Handling:** Only MetricsComparison.delta_pct can be null; all other response fields are required

### Loading & Error Patterns
- Each panel fetches independently; show loading/error per panel
- If parent filters change, refetch only affected panels
- Retry button should repeat the same API call with same parameters

### Empty States
- Empty results are distinct from errors (e.g., no alerts found vs API error)
- Provide actionable guidance: "Try adjusting threshold" for alerts, "No income in range" for categories

---

## Implementation Notes (Guidance, Not Instructions)

**When implementing these components:**

1. Use TypeScript interfaces from `frontend/specs/api-types.ts` and `frontend/specs/param-types.ts`
2. Query parameters should use `AlertsParams`, `TopCategoriesParams`, etc.
3. Response types should match `MetricsAlert`, `TopCategoryItem`, etc.
4. Follow existing naming conventions: kebab-case filenames, PascalCase component names
5. Place dashboard feature components in `frontend/src/components/dashboard/`
6. Store shared utilities in `frontend/src/lib/`
7. Use existing UI primitives from `frontend/src/components/ui/`
8. Import `cn` utility from `frontend/src/lib/utils.ts` for class composition

**TypeScript imports to use:**
```typescript
// From spec files (located in frontend/specs/, not under src/)
// Import path depends on bundler configuration; examples:
// - Relative: import type { MetricsAlert, ... } from "../../specs/api-types";
// - Alias (if configured): import type { MetricsAlert, ... } from "@/specs/api-types";
// Verify the actual import path with your TypeScript configuration.

import type {
  MetricsAlert,
  TopCategoryItem,
  MetricsFacets,
  MetricsComparison,
  FinancialMovement,
} from "../api-types";  // or @/specs/api-types (depending on tsconfig paths)

import type {
  AlertsParams,
  TopCategoriesParams,
  DateRangeFilter,
  MetricsSummaryParams,
  ComparisonParams,
} from "../param-types";  // or @/specs/param-types (depending on tsconfig paths)

// From existing types in src/lib/
import type {
  OperationType,
  Category,
  BusinessType,
} from "@/lib/financial-types";
```

---

## Specification Validation

This specification was created after:
- ✅ Verifying API endpoints against backend implementation
- ✅ Confirming query parameters and response schemas
- ✅ Testing endpoints with live backend instance
- ✅ Reviewing project conventions and existing components
- ✅ Aligning with TypeScript interfaces in `api-types.ts` and `param-types.ts`

**No implementation code is included. This is a specification-only document.**

