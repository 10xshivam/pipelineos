import { supabaseServer } from "@/services/supabase/server";

export async function getRealIncome() {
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
    .eq("status", "real")
    .order("received_date", { ascending: false });

  if (error) throw error;
  return data;
}

// Get unpaid accepted invoices for the dropdown
export async function getUnpaidAcceptedInvoices() {
  const { data, error } = await supabaseServer
    .from("accepted_income")
    .select(
      `
      id,
      invoice_number,
      amount,
      currency,
      pipeline_projects (
        project_name
      ),
      pipeline_milestones (
        name
      )
    `,
    )
    .neq("status", "paid")
    .order("created_at", { ascending: false });

  if (error) throw error;

  // Transform data to include project_name and milestone_name at top level
  return (data || []).map((item: any) => ({
    id: item.id,
    invoice_number: item.invoice_number,
    amount: item.amount,
    currency: item.currency,
    project_name: Array.isArray(item.pipeline_projects)
      ? item.pipeline_projects[0]?.project_name
      : item.pipeline_projects?.project_name || "Unknown Project",
    milestone_name: Array.isArray(item.pipeline_milestones)
      ? item.pipeline_milestones[0]?.name
      : item.pipeline_milestones?.name || null,
  }));
}

// Get all accounts for the dropdown
export async function getAccounts() {
  const { data, error } = await supabaseServer
    .from("accounts")
    .select("id, name, currency")
    .order("name", { ascending: true });

  if (error) throw error;
  return data || [];
}

import { AddRealIncomeInput, UpdateRealIncomeInput } from "@/types/real-income";

export async function addRealIncome(payload: AddRealIncomeInput) {
  /* 1️⃣ Get accepted income */
  const { data: accepted, error } = await supabaseServer
    .from("accepted_income")
    .select("id, amount, currency, status")
    .eq("id", payload.acceptedIncomeId)
    .single();

  if (error || accepted.status === "paid") {
    throw new Error("Invoice already paid or invalid");
  }

  /* 2️⃣ Insert real income */
  const { error: insertError } = await supabaseServer
    .from("real_income")
    .insert({
      accepted_income_id: payload.acceptedIncomeId,
      account_id: payload.accountId,
      amount: payload.amount,
      currency: payload.currency,
      received_date: payload.receivedDate,
      payment_method: payload.paymentMethod,
    });

  if (insertError) throw insertError;

  /* 3️⃣ Mark accepted as paid */
  await supabaseServer
    .from("accepted_income")
    .update({ status: "paid" })
    .eq("id", payload.acceptedIncomeId);

  /* 4️⃣ Update account balance */
  await supabaseServer.rpc("increment_balance", {
    acc_id: payload.accountId,
    amt: payload.amount,
  });
}

export async function updateRealIncome(payload: UpdateRealIncomeInput) {
  /* 1️⃣ Get current real income data */
  const { data: current, error } = await supabaseServer
    .from("real_income")
    .select("account_id, amount")
    .eq("id", payload.id)
    .single();

  if (error || !current) {
    throw new Error("Real income record not found");
  }

  /* 2️⃣ Reverse the old account balance */
  await supabaseServer.rpc("decrement_balance", {
    acc_id: current.account_id,
    amt: current.amount,
  });

  /* 3️⃣ Update the real income record */
  const { error: updateError } = await supabaseServer
    .from("real_income")
    .update({
      account_id: payload.accountId,
      amount: payload.amount,
      currency: payload.currency,
      received_date: payload.receivedDate,
      payment_method: payload.paymentMethod,
    })
    .eq("id", payload.id);

  if (updateError) throw updateError;

  /* 4️⃣ Add the new amount to the new account */
  await supabaseServer.rpc("increment_balance", {
    acc_id: payload.accountId,
    amt: payload.amount,
  });
}

export async function deleteRealIncome(id: string) {
  /* 1️⃣ Get real income */
  const { data, error } = await supabaseServer
    .from("real_income")
    .select("accepted_income_id, account_id, amount")
    .eq("id", id)
    .single();

  if (error) throw error;

  /* 2️⃣ Reverse account balance */
  await supabaseServer.rpc("decrement_balance", {
    acc_id: data.account_id,
    amt: data.amount,
  });

  /* 3️⃣ Mark accepted as unpaid */
  await supabaseServer
    .from("accepted_income")
    .update({ status: "accepted" })
    .eq("id", data.accepted_income_id);

  /* 4️⃣ Delete real income */
  await supabaseServer.from("real_income").delete().eq("id", id);
}
