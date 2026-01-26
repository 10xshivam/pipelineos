// Analytics response types

export type IncomeBreakdown = {
  pipeline: number;
  accepted: number;
  real: number;
};

export type ExpenseDistribution = {
  subscriptions: number;
  oneTime: number;
  salaries: number;
  total: number;
};

export type AnalyticsSummary = {
  netIncome: number;
  totalIncome: number;
  totalExpenses: number;
  profitMargin: number;
  symbol: string;
};

export type AnalyticsData = {
  incomeBreakdown: IncomeBreakdown;
  expenseDistribution: ExpenseDistribution;
  summary: AnalyticsSummary;
};
