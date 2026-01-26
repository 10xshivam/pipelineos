import { supabaseServer } from "@/services/supabase/server";
import { AddPipelineInput } from "@/types/pipeline";

/* Get all pipeline projects (only status = 'pipeline') */
export async function getAllPipelines() {
  const { data, error } = await supabaseServer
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
    .eq("status", "pipeline")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}

/* Add pipeline project */
export async function createPipeline(payload: AddPipelineInput) {
  const { milestones, ...project } = payload;

  const { data: projectRow, error } = await supabaseServer
    .from("pipeline_projects")
    .insert({
      project_name: project.projectName,
      client_name: project.clientName,
      total_amount: project.totalAmount,
      currency: project.currency,
      description: project.description,
      expected_date: project.expectedDate,
    })
    .select()
    .single();

  if (error) throw error;

  if (milestones?.length) {
    const { error: milestoneError } = await supabaseServer
      .from("pipeline_milestones")
      .insert(
        milestones.map((m) => ({
          project_id: projectRow.id,
          name: m.name,
          amount: m.amount,
          date: m.date,
        })),
      );

    if (milestoneError) throw milestoneError;
  }

  return projectRow;
}

/* Update pipeline project */
export async function updatePipeline(
  id: string,
  payload: Partial<AddPipelineInput>,
) {
  const { error } = await supabaseServer
    .from("pipeline_projects")
    .update({
      project_name: payload.projectName,
      client_name: payload.clientName,
      total_amount: payload.totalAmount,
      currency: payload.currency,
      description: payload.description,
      expected_date: payload.expectedDate,
    })
    .eq("id", id);

  if (error) throw error;
}

/* Delete pipeline (milestones auto deleted) */
export async function deletePipeline(id: string) {
  const { error } = await supabaseServer
    .from("pipeline_projects")
    .delete()
    .eq("id", id);

  if (error) throw error;
}
