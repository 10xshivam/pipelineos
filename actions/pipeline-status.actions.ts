"use server"

import { rejectPipeline } from "@/services/pipeline-status.service"
import { revalidatePath } from "next/cache"

export async function rejectPipelineAction(
  projectId: string,
  milestoneId?: string
) {
  await rejectPipeline(projectId, milestoneId)
  revalidatePath("/dashboard/income")
}
