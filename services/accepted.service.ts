import { supabaseServer } from "@/services/supabase/server";
import {
  AddAcceptedIncomeInput,
  UpdateAcceptedIncomeInput,
} from "@/types/accepted";

/* Get accepted income list (only status != 'paid') */
export async function getAcceptedIncome() {
  const { data, error } = await supabaseServer
    .from("accepted_income")
    .select(
      `
      id,
      invoice_number,
      amount,
      currency,
      due_date,
      status,
      pipeline_projects (
        project_name,
        client_name
      ),
      pipeline_milestones (
        name
      )
    `,
    )
    .neq("status", "paid")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}

export async function addAcceptedIncome(payload: AddAcceptedIncomeInput) {
  const { projectId, milestoneId } = payload;

  /* 1️⃣ Insert accepted income */
  const { error } = await supabaseServer.from("accepted_income").insert({
    project_id: projectId,
    milestone_id: milestoneId ?? null,
    invoice_number: payload.invoiceNumber,
    amount: payload.amount,
    currency: payload.currency,
    due_date: payload.dueDate,
  });

  if (error) throw error;

  /* 2️⃣ Update status */
  if (milestoneId) {
    await supabaseServer
      .from("pipeline_milestones")
      .update({ status: "accepted" })
      .eq("id", milestoneId);
  } else {
    await supabaseServer
      .from("pipeline_projects")
      .update({ status: "accepted" })
      .eq("id", projectId);
  }
}

export async function getEligibleForAcceptance() {
  const { data: projects, error: projectsError } = await supabaseServer
    .from("pipeline_projects")
    .select(
      `
      id,
      project_name,
      client_name,
      total_amount,
      currency,
      status,
      pipeline_milestones (
        id,
        name,
        amount,
        status
      )
    `,
    )
    .order("created_at", { ascending: false })
    .eq("status", "pipeline");

  if (projectsError) throw projectsError;

  return { projects: projects || [] };
}

export async function updateAcceptedIncome(payload: UpdateAcceptedIncomeInput) {
  const { error } = await supabaseServer
    .from("accepted_income")
    .update({
      invoice_number: payload.invoiceNumber,
      amount: payload.amount,
      currency: payload.currency,
      due_date: payload.dueDate,
    })
    .eq("id", payload.id);

  if (error) throw error;
}

export async function deleteAcceptedIncome(id: string) {
  const { data, error } = await supabaseServer
    .from("accepted_income")
    .select("project_id, milestone_id")
    .eq("id", id)
    .single();

  if (error || !data) {
    throw new Error("Accepted income record not found");
  }

  await supabaseServer.from("accepted_income").delete().eq("id", id);

  if (data.milestone_id) {
    await supabaseServer
      .from("pipeline_milestones")
      .update({ status: "pipeline" })
      .eq("id", data.milestone_id);
  } else {
    await supabaseServer
      .from("pipeline_projects")
      .update({ status: "pipeline" })
      .eq("id", data.project_id);
  }
}
