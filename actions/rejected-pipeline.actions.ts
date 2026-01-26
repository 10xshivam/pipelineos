"use server"

import {
  getRejectedPipelines,
  deleteRejectedPipeline,
  deleteRejectedMilestone,
} from "@/services/rejected-pipeline.service"
import { revalidatePath } from "next/cache"

/* READ - fetch rejected pipelines */
export async function fetchRejectedPipelinesAction() {
  return getRejectedPipelines()
}

/* DELETE - delete rejected project */
export async function deleteRejectedPipelineAction(projectId: string) {
  await deleteRejectedPipeline(projectId)
  revalidatePath("/dashboard/income")
}

/* DELETE - delete rejected milestone */
export async function deleteRejectedMilestoneAction(milestoneId: string) {
  await deleteRejectedMilestone(milestoneId)
  revalidatePath("/dashboard/income")
}
