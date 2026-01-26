"use server"

import {
  getClosedRealIncome,
  deleteClosedRealIncome,
} from "@/services/closed-pipeline.service"
import { revalidatePath } from "next/cache"

/* READ - fetch closed real income */
export async function fetchClosedRealIncomeAction() {
  return getClosedRealIncome()
}

/* DELETE - delete closed real income */
export async function deleteClosedRealIncomeAction(realIncomeId: string) {
  await deleteClosedRealIncome(realIncomeId)
  revalidatePath("/dashboard/income")
}
