export type DashboardIncome = {
  pipeline: number
  accepted: number
  real: number
}

export type DashboardExpenses = {
  subscriptions: number
  oneTime: number
  salaries: number
  total: number
}

export type DashboardSummary = {
  netIncome: number
  totalAccounts: number
}

export type DashboardAccount = {
  id: string
  name: string
  currency: "USD" | "INR"
  balance: number
}

export type DashboardResponse = {
  income: DashboardIncome
  expenses: DashboardExpenses
  summary: DashboardSummary
  accounts: DashboardAccount[]
}

export type StatCardProps = {
    icon: React.ReactNode
    label: string
    value: number
    iconBgColor: string
}
