"use server"

import { getAnalyticsData } from "@/services/analytics.service"
import { AnalyticsPeriod } from "@/lib/date-range"

export async function fetchAnalyticsAction(
  period: AnalyticsPeriod,
  customRange?: { from: string; to: string }
) {
  return getAnalyticsData(period, customRange)
}
