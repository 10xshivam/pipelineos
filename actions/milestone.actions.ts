"use server"

import {
  getMilestonesByProject,
  addMilestone,
  updateMilestone,
  deleteMilestone,
} from "@/services/milestone.service"

import {
  AddMilestoneInput,
  UpdateMilestoneInput,
} from "@/types/milestone"

import { revalidatePath } from "next/cache"

/* READ – fetch milestones for dialog */
export async function fetchMilestonesAction(projectId: string) {
  return getMilestonesByProject(projectId)
}

/* CREATE */
export async function addMilestoneAction(payload: AddMilestoneInput) {
  await addMilestone(payload)
  revalidatePath("dashboard/income") // or /income/pipeline
}

/* UPDATE */
export async function updateMilestoneAction(
  milestoneId: string,
  payload: UpdateMilestoneInput
) {
  await updateMilestone(milestoneId, payload)
  revalidatePath("dashboard/income")
}

/* DELETE */
export async function deleteMilestoneAction(milestoneId: string) {
  await deleteMilestone(milestoneId)
  revalidatePath("dashboard/income")
}
