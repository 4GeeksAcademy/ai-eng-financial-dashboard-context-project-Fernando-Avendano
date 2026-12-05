/**
 * Query Parameter Type Definitions
 *
 * This file contains TypeScript interfaces for all API request query parameters.
 * These types define optional/required parameters, defaults, and constraints
 * matching the verified backend OpenAPI schemas.
 *
 * All parameters are optional (marked with `?`) unless explicitly required.
 * Constraints and defaults are documented in JSDoc comments.
 */

import type {
  OperationType,
  BusinessType,
  Category,
  GroupBy,
} from "./api-types";

// ============================================================================
// Shared Filters
// ============================================================================

/**
 * Reusable date range filter interface.
 * Used by multiple endpoints to specify period boundaries.
 *
 * Both parameters are optional and independent:
 * - Can omit both (uses all available data)
 * - Can specify start_date only (no upper bound)
 * - Can specify end_date only (no lower bound)
 * - Can specify both (bounded range)
 */
export interface DateRangeFilter {
  /**
   * Start date (inclusive) in ISO format (YYYY-MM-DD).
   * Optional. If omitted, no lower bound is applied.
   * Independent of end_date; can be used without it.
   */
  start_date?: string;

  /**
   * End date (inclusive) in ISO format (YYYY-MM-DD).
   * Optional. If omitted, no upper bound is applied.
   * Independent of start_date; can be used without it.
   */
  end_date?: string;
}

// ============================================================================
// Endpoint-Specific Parameters
// ============================================================================

/**
 * Query parameters for GET /api/metrics endpoint.
 *
 * Returns individual financial transactions with optional filtering.
 * Currently used by frontend to fetch all movements.
 *
 * All parameters are optional. When omitted, returns all 360 movements.
 */
export interface MetricsParams extends DateRangeFilter {
  /**
   * Filter by transaction category.
   * Optional. When omitted, all categories are included.
   * Valid values: "suppliers", "sales", "operational", "administrative", "others".
   */
  category?: Category;

  /**
   * Filter by transaction type.
   * Optional. When omitted, both income and outcome are included.
   * Valid values: "income", "outcome".
   */
  operation_type?: OperationType;
}

/**
 * Query parameters for GET /api/metrics/summary endpoint.
 *
 * Returns aggregated financial metrics grouped by time period.
 * Supports filtering and time-period grouping.
 *
 * All parameters are optional.
 */
export interface MetricsSummaryParams extends DateRangeFilter {
  /**
   * Time period grouping for aggregation.
   * Optional. Default: "month".
   * Valid values: "day" (YYYY-MM-DD), "week" (YYYY-Www), "month" (YYYY-MM).
   */
  group_by?: GroupBy;

  /**
   * Filter by transaction category.
   * Optional. When omitted, all categories are included.
   * Valid values: "suppliers", "sales", "operational", "administrative", "others".
   */
  category?: Category;

  /**
   * Filter by transaction type.
   * Optional. When omitted, both income and outcome are included.
   * Valid values: "income", "outcome".
   */
  operation_type?: OperationType;

  /**
   * Filter by business type.
   * Optional. When omitted, both B2B and B2C are included.
   * Valid values: "B2B", "B2C".
   * Filtering applied before aggregation (affects group totals).
   */
  business_type?: BusinessType;
}

/**
 * Query parameters for GET /api/metrics/categories/top endpoint.
 *
 * Returns top N categories by total amount for a specified operation type.
 *
 * All parameters are optional except operation_type is recommended.
 */
export interface TopCategoriesParams extends DateRangeFilter {
  /**
   * Filter by transaction type.
   * Optional. Default: "outcome".
   * Valid values: "income", "outcome".
   * Recommendation: Explicitly specify to avoid confusion.
   */
  operation_type?: OperationType;

  /**
   * Maximum number of categories to return, sorted descending by total_amount.
   * Optional. Default: 5.
   * Constraint: Integer between 1 and 20 (inclusive).
   * Note: Actual returned count may be less (e.g., income has only 2 categories).
   */
  limit?: number;

  /**
   * Filter by business type.
   * Optional. When omitted, both B2B and B2C are included.
   * Valid values: "B2B", "B2C".
   * Filtering applied before aggregation (affects category totals).
   */
  business_type?: BusinessType;
}

/**
 * Query parameters for GET /api/metrics/alerts endpoint.
 *
 * Returns periods with expense increases exceeding a specified threshold.
 *
 * All parameters are optional.
 */
export interface AlertsParams extends DateRangeFilter {
  /**
   * Increase ratio threshold (0.0–1.0+) to trigger an alert.
   * Optional. Default: 0.3 (30%).
   * Constraint: Must be non-negative (>= 0.0); no upper limit.
   * Alert triggered when: (outcome_total - baseline_average) / baseline_average > threshold.
   * Example: threshold=0.3 alerts on 30%+ increase; threshold=0.0 alerts on any increase.
   */
  threshold?: number;

  /**
   * Time period grouping for alert calculation.
   * Optional. Default: "month".
   * Valid values: "day" (YYYY-MM-DD), "week" (YYYY-Www), "month" (YYYY-MM).
   */
  group_by?: GroupBy;

  /**
   * Filter by business type.
   * Optional. When omitted, both B2B and B2C are included.
   * Valid values: "B2B", "B2C".
   * Filtering applied before aggregation (affects baseline calculation).
   */
  business_type?: BusinessType;
}

/**
 * Query parameters for GET /api/metrics/comparison endpoint.
 *
 * Returns period-over-period comparison metrics.
 * Compares specified period against same-length preceding period.
 *
 * Both start_date and end_date are REQUIRED.
 */
export interface ComparisonParams {
  /**
   * Start date (inclusive) of the period to analyze, ISO format (YYYY-MM-DD).
   * REQUIRED. No default value.
   * Comparison automatically uses same-length period immediately before this date.
   */
  start_date: string;

  /**
   * End date (inclusive) of the period to analyze, ISO format (YYYY-MM-DD).
   * REQUIRED. No default value.
   * Period duration = end_date - start_date; prior period uses same duration.
   */
  end_date: string;

  /**
   * Filter by business type.
   * Optional. When omitted, both B2B and B2C are included.
   * Valid values: "B2B", "B2C".
   * Filtering applied before comparison calculation.
   */
  business_type?: BusinessType;
}
