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
