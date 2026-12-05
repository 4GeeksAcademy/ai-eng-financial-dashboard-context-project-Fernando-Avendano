/**
 * API Response Type Definitions
 *
 * This file contains TypeScript interfaces for all API response models.
 * These types are derived from verified OpenAPI schemas and backend Pydantic models.
 *
 * All response properties are non-optional and non-nullable unless explicitly documented.
 * Enum values are literal unions matching backend contract.
 */

// ============================================================================
// Enum Types
// ============================================================================

/**
 * Type of financial operation.
 */
export type OperationType = "income" | "outcome";

/**
 * Business classification.
 */
export type BusinessType = "B2B" | "B2C";

/**
 * Financial transaction category.
 */
export type Category =
  | "suppliers"
  | "sales"
  | "operational"
  | "administrative"
  | "others";

/**
 * Time period grouping for aggregated metrics.
 */
export type GroupBy = "day" | "week" | "month";

// ============================================================================
// Response Models
// ============================================================================

/**
 * Individual financial transaction record.
 *
 * Returned by GET /api/metrics endpoint.
 */
export interface FinancialMovement {
  /**
   * Transaction date in ISO format (YYYY-MM-DD).
   * Relative to current date; generated with seed=42 for reproducibility.
   */
  create_date: string;

  /**
   * Transaction amount in currency units (float).
   * Current dataset ranges: Income $800–$12,000, Outcome $500–$9,000.
   * Ranges are determined by data generation logic, not API contract constraints.
   */
  amount: number;

  /**
   * Transaction type: income (revenue) or outcome (expense).
   */
  operation_type: OperationType;

  /**
   * Transaction category.
   * Current data: Income uses "sales" (90%) and "others" (10%).
   * Outcome randomly uses one of: "suppliers", "operational", "administrative", "others".
   * Category distribution is data-generation dependent, not API-guaranteed.
   */
  category: Category;

  /**
   * Business type classification: B2B (business-to-business) or B2C (business-to-consumer).
   */
  business_type: BusinessType;
}

/**
 * Available filter options for metrics queries.
 *
 * Returned by GET /api/metrics/facets endpoint.
 * No query parameters accepted; response represents all available values.
 */
export interface MetricsFacets {
  /**
   * Array of operation types present in the current dataset.
   * Returns the unique operation types found in generated movements.
   * With current data generation (seed=42), always contains both types,
   * but this is data-dependent, not an API contract guarantee.
   */
  operation_types: OperationType[];

  /**
   * Array of business types present in the current dataset.
   * Returns the unique business types found in generated movements.
   * With current data generation (55% B2B, 45% B2C probability), always contains both types,
   * but this is data-dependent, not an API contract guarantee.
   */
  business_types: BusinessType[];

  /**
   * Array of transaction categories present in the current dataset.
   * Returns the unique categories found in generated movements, sorted alphabetically.
   * With current data generation, includes all 5 categories,
   * but this is data-dependent, not an API contract guarantee.
   */
  categories: Category[];

  /**
   * Minimum date in dataset, ISO format (YYYY-MM-DD).
   * Represents the earliest transaction date.
   */
  min_date: string;

  /**
   * Maximum date in dataset, ISO format (YYYY-MM-DD).
   * Represents the latest transaction date.
   */
  max_date: string;
}

/**
 * Aggregated financial summary for a time period.
 *
 * Returned by GET /api/metrics/summary endpoint (array response).
 */
export interface MetricsSummaryItem {
  /**
   * Time period identifier.
   * Format depends on group_by parameter:
   * - "month": "YYYY-MM" (e.g., "2026-01")
   * - "week": "YYYY-Www" (e.g., "2026-W01")
   * - "day": "YYYY-MM-DD" (e.g., "2026-01-01")
   */
  period: string;

  /**
   * Total income (revenue) for the period.
   */
  income: number;

  /**
   * Total outcome (expenses) for the period.
   */
  outcome: number;

  /**
   * Net result for the period (income - outcome).
   * Can be negative if expenses exceed revenue.
   */
  net: number;
}

/**
 * Top categories by total amount within a time period.
 *
 * Returned by GET /api/metrics/categories/top endpoint (array response).
 * Results are sorted descending by total_amount.
 */
export interface TopCategoryItem {
  /**
   * Transaction category.
   */
  category: Category;

  /**
   * Operation type for this category result.
   * Echoes the operation_type query parameter sent in request.
   */
  operation_type: OperationType;

  /**
   * Total amount for this category, sum of all matching transactions.
   */
  total_amount: number;
}

/**
 * Alert for periods with unusual expense increases.
 *
 * Returned by GET /api/metrics/alerts endpoint (array response).
 * Alert triggered when: (outcome_total - baseline_average) / baseline_average > threshold.
 */
export interface MetricsAlert {
  /**
   * Time period identifier.
   * Format depends on group_by parameter:
   * - "month": "YYYY-MM" (e.g., "2026-01")
   * - "week": "YYYY-Www" (e.g., "2026-W01")
   * - "day": "YYYY-MM-DD" (e.g., "2026-01-01")
   */
  period: string;

  /**
   * Total expenses for this period.
   */
  outcome_total: number;

  /**
   * Rolling average of expenses from prior periods.
   * Baseline is recalculated cumulatively; each period uses average of all preceding periods.
   */
  baseline_average: number;

  /**
   * Increase ratio: (outcome_total - baseline_average) / baseline_average.
   * Positive value indicates expense increase; negative indicates decrease.
   * Alert triggered when ratio exceeds the threshold parameter (default: 0.3 = 30%).
   */
  increase_ratio: number;
}

/**
 * Period-over-period comparison metrics.
 *
 * Returned by GET /api/metrics/comparison endpoint.
 * Compares a specified period against the same-length period immediately preceding it.
 */
export interface MetricsComparison {
  /**
   * Net value (income - outcome) for the queried period.
   */
  current_period: number;

  /**
   * Net value (income - outcome) for the same-length period immediately before the queried period.
   */
  previous_period: number;

  /**
   * Absolute difference: current_period - previous_period.
   */
  delta_abs: number;

  /**
   * Percentage change: (delta_abs / abs(previous_period)) * 100.
   * Null if previous_period is zero (division by zero protection).
   */
  delta_pct: number | null;
}
