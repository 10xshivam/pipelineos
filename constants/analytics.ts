import { ChartConfig } from "@/components/ui/chart";

// Period options for the filter dropdown
export const periodOptions = [
  { value: "ALL_TIME", label: "All Time" },
  { value: "THIS_YEAR", label: "This Year" },
  { value: "THIS_MONTH", label: "This Month" },
  { value: "THIS_WEEK", label: "This Week" },
  { value: "CUSTOM_RANGE", label: "Custom Range" },
] as const;

// Chart colors
export const CHART_COLORS = {
  pipeline: "#166534", // Dark green (muted)
  accepted: "#a3a3a3", // Gray
  real: "#0d9488", // Teal for differentiation
  income: "#166534", // Dark green
  expenses: "#a3a3a3", // Gray
  subscriptions: "#15803d", // Green
  oneTime: "#ea580c", // Orange
  salaries: "#f97316", // Light orange
} as const;

// Income breakdown chart config
export const incomeChartConfig = {
  pipeline: { label: "Pipeline", color: CHART_COLORS.pipeline },
  accepted: { label: "Accepted", color: CHART_COLORS.accepted },
  real: { label: "Real", color: CHART_COLORS.real },
} satisfies ChartConfig;

// Income vs Expenses chart config
export const incomeVsExpensesConfig = {
  income: { label: "Income", color: CHART_COLORS.income },
  expenses: { label: "Expenses", color: CHART_COLORS.expenses },
} satisfies ChartConfig;

// Expense pie chart colors
export const PIE_COLORS = [
  CHART_COLORS.oneTime,
  CHART_COLORS.subscriptions,
  CHART_COLORS.salaries,
] as const;
