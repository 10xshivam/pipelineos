import { supabaseServer } from "@/services/supabase/server";

/* Get all closed real income records */
export async function getClosedRealIncome() {
  const { data, error } = await supabaseServer
    .from("real_income")
    .select(
      `
      id,
      amount,
      currency,
      received_date,
      payment_method,
      account_id,
      status,

      accounts (
        name,
        currency
      ),

      accepted_income (
        invoice_number,
        pipeline_projects (
          id,
          project_name,
          client_name
        ),
        pipeline_milestones (
          id,
          name
        )
      )
    `,
    )
    .eq("status", "closed")
    .order("received_date", { ascending: false });

  if (error) throw error;
  return data;
}

/* Delete closed real income (permanently delete the payment record) */
export async function deleteClosedRealIncome(realIncomeId: string) {
  // We should probably use the same logic as deleteRealIncome but without reverting balance?
  // Or just delete the record if it's already closed.
  // The user said "option just like in pipeline to reject", which meant delete for rejected.
  
  const { error } = await supabaseServer
    .from("real_income")
    .delete()
    .eq("id", realIncomeId)
    .eq("status", "closed");

  if (error) throw error;
}
