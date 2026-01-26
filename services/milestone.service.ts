import { supabaseServer } from "@/services/supabase/server"
import {
  AddMilestoneInput,
  UpdateMilestoneInput,
} from "@/types/milestone"

/* Get all milestones of a project */
export async function getMilestonesByProject(projectId: string) {
  const { data, error } = await supabaseServer
    .from("pipeline_milestones")
    .select("id, project_id, name, amount, date, status")
    .eq("project_id", projectId)
    .order("date", { ascending: true })

  if (error) throw error
  return data
}

/* Add milestone */
export async function addMilestone(payload: AddMilestoneInput) {
  const { error } = await supabaseServer
    .from("pipeline_milestones")
    .insert({
      project_id: payload.projectId,
      name: payload.name,
      amount: payload.amount,
      date: payload.date,
    })

  if (error) throw error
}

/* Update milestone */
export async function updateMilestone(
  milestoneId: string,
  payload: UpdateMilestoneInput
) {
  const { error } = await supabaseServer
    .from("pipeline_milestones")
    .update({
      name: payload.name,
      amount: payload.amount,
      date: payload.date,
    })
    .eq("id", milestoneId)

  if (error) throw error
}

/* Delete milestone */
export async function deleteMilestone(milestoneId: string) {
  const { error } = await supabaseServer
    .from("pipeline_milestones")
    .delete()
    .eq("id", milestoneId)

  if (error) throw error
}
