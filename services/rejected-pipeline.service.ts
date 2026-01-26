import { supabaseServer } from "@/services/supabase/server";

/* Get all rejected pipeline projects and projects with rejected milestones */
export async function getRejectedPipelines() {
  // Get projects that are rejected OR have rejected milestones
  const { data: rejectedProjects, error: e1 } = await supabaseServer
    .from("pipeline_projects")
    .select(
      `
      id,
      project_name,
      client_name,
      total_amount,
      currency,
      description,
      expected_date,
      status,
      pipeline_milestones (
        id,
        name,
        amount,
        date,
        status
      )
    `,
    )
    .eq("status", "rejected")
    .order("created_at", { ascending: false });

  if (e1) throw e1;

  // Get projects that have rejected milestones (but project itself may not be rejected)
  const { data: projectsWithRejectedMilestones, error: e2 } = await supabaseServer
    .from("pipeline_projects")
    .select(
      `
      id,
      project_name,
      client_name,
      total_amount,
      currency,
      description,
      expected_date,
      status,
      pipeline_milestones!inner (
        id,
        name,
        amount,
        date,
        status
      )
    `,
    )
    .neq("status", "rejected")
    .eq("pipeline_milestones.status", "rejected")
    .order("created_at", { ascending: false });

  if (e2) throw e2;

  // Merge and deduplicate by id
  const allProjects = [...(rejectedProjects || []), ...(projectsWithRejectedMilestones || [])];
  const uniqueProjects = Array.from(
    new Map(allProjects.map((p) => [p.id, p])).values()
  );

  return uniqueProjects;
}

/* Delete rejected pipeline project */
export async function deleteRejectedPipeline(projectId: string) {
  // Milestones will cascade delete due to FK constraint
  const { error } = await supabaseServer
    .from("pipeline_projects")
    .delete()
    .eq("id", projectId)
    .eq("status", "rejected"); // Safety check - only delete if rejected

  if (error) throw error;
}

/* Delete rejected milestone only */
export async function deleteRejectedMilestone(milestoneId: string) {
  const { error } = await supabaseServer
    .from("pipeline_milestones")
    .delete()
    .eq("id", milestoneId)
    .eq("status", "rejected"); // Safety check - only delete if rejected

  if (error) throw error;
}
