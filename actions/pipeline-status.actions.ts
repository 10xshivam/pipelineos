"use server"

import { rejectPipeline, closePipeline, closeRealIncome } from "@/services/pipeline-status.service"
import { revalidatePath } from "next/cache"

export async function rejectPipelineAction(
  projectId: string,
  milestoneId?: string
) {
  await rejectPipeline(projectId, milestoneId)
  revalidatePath("/dashboard/income")
}

export async function closePipelineAction(
  projectId: string,
  milestoneId?: string
) {
  await closePipeline(projectId, milestoneId)
  revalidatePath("/dashboard/income")
}

export async function closeRealIncomeAction(realIncomeId: string) {
  await closeRealIncome(realIncomeId)
  revalidatePath("/dashboard/income")
}
