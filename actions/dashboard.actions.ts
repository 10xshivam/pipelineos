"use server"

import { getDashboardData } from "@/services/dashboard.service"
import { unstable_noStore as noStore } from "next/cache"

export async function fetchDashboardAction() {
  noStore()
  return getDashboardData()
}
