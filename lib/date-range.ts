export type AnalyticsPeriod =
  | "ALL_TIME"
  | "THIS_YEAR"
  | "THIS_MONTH"
  | "THIS_WEEK"
  | "CUSTOM_RANGE"

export function resolveDateRange(
  period: AnalyticsPeriod,
  custom?: { from: string; to: string }
) {
  const now = new Date()

  if (period === "ALL_TIME") {
    return {}
  }

  if (period === "THIS_YEAR") {
    const yearStart = new Date(now.getFullYear(), 0, 1)
    yearStart.setHours(0, 0, 0, 0)
    const yearEnd = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999)
    return {
      from: yearStart,
      to: yearEnd,
    }
  }

  if (period === "THIS_MONTH") {
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
    monthStart.setHours(0, 0, 0, 0)
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999)
    return {
      from: monthStart,
      to: monthEnd,
    }
  }

  if (period === "THIS_WEEK") {
    const day = now.getDay() || 7
    const monday = new Date(now)
    monday.setDate(now.getDate() - day + 1)
    monday.setHours(0, 0, 0, 0)

    const sunday = new Date(monday)
    sunday.setDate(monday.getDate() + 6)
    sunday.setHours(23, 59, 59, 999)

    return {
      from: monday,
      to: sunday,
    }
  }

  if (period === "CUSTOM_RANGE" && custom) {
    return {
      from: new Date(custom.from),
      to: new Date(custom.to),
    }
  }

  return {}
}
