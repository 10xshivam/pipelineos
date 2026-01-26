import { supabaseServer } from "@/services/supabase/server";

export async function rejectPipeline(
  projectId: string,
  milestoneId?: string
) {
  if (milestoneId) {
    await supabaseServer
      .from("pipeline_milestones")
      .update({ status: "rejected" })
      .eq("id", milestoneId)
  } else {
    await supabaseServer
      .from("pipeline_projects")
      .update({ status: "rejected" })
      .eq("id", projectId)

    await supabaseServer
      .from("pipeline_milestones")
      .update({ status: "rejected" })
      .eq("project_id", projectId)
  }
}

export async function closePipeline(
  projectId: string,
  milestoneId?: string
) {
  if (milestoneId) {
    await supabaseServer
      .from("pipeline_milestones")
      .update({ status: "closed" })
      .eq("id", milestoneId)
  } else {
    await supabaseServer
      .from("pipeline_projects")
      .update({ status: "closed" })
      .eq("id", projectId)

    await supabaseServer
      .from("pipeline_milestones")
      .update({ status: "closed" })
      .eq("project_id", projectId)
  }
}

export async function closeRealIncome(realIncomeId: string) {
  const { error } = await supabaseServer
    .from("real_income")
    .update({ status: "closed" })
    .eq("id", realIncomeId);

  if (error) throw error;
}
