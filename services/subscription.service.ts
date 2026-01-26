import { supabaseServer } from "@/services/supabase/server";

export async function getSubscriptions() {
  const { data, error } = await supabaseServer
    .from("subscriptions")
    .select(
      `
      id,
      name,
      amount,
      currency,
      billing_cycle,
      next_billing_date,
      accounts (
        name
      )
    `,
    )
    .order("next_billing_date", { ascending: true });

  if (error) throw error;
  return data;
}

import { AddSubscriptionInput } from "@/types/subscription";

export async function addSubscription(payload: AddSubscriptionInput) {
  const { error } = await supabaseServer.from("subscriptions").insert({
    name: payload.name,
    amount: payload.amount,
    currency: payload.currency,
    billing_cycle: payload.billingCycle,
    next_billing_date: payload.nextBillingDate,
    account_id: payload.accountId ?? null,
  });

  if (error) throw error;

  /* Deduct from account balance if account is specified */
  if (payload.accountId) {
    await supabaseServer.rpc("decrement_balance", {
      acc_id: payload.accountId,
      amt: payload.amount,
    });
  }
}

export async function deleteSubscription(id: string) {
  /* 1️⃣ Get subscription data first */
  const { data, error: fetchError } = await supabaseServer
    .from("subscriptions")
    .select("account_id, amount")
    .eq("id", id)
    .single();

  if (fetchError) throw fetchError;

  /* 2️⃣ Delete the subscription */
  const { error } = await supabaseServer
    .from("subscriptions")
    .delete()
    .eq("id", id);

  if (error) throw error;

  /* 3️⃣ Restore account balance if account was specified */
  if (data?.account_id) {
    await supabaseServer.rpc("increment_balance", {
      acc_id: data.account_id,
      amt: data.amount,
    });
  }
}
