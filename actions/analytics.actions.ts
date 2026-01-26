"use server"

import { getAnalyticsData } from "@/services/analytics.service"
import { AnalyticsPeriod } from "@/lib/date-range"
import { unstable_noStore as noStore } from "next/cache"

export async function fetchAnalyticsAction(
  period: AnalyticsPeriod,
  customRange?: { from: string; to: string }
) {
  noStore()
  return getAnalyticsData(period, customRange)
}
