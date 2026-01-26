import { AddOneTimeExpenseInput } from "@/types/one-time-expense"
import { supabaseServer } from "@/services/supabase/server"

export async function getOneTimeExpenses() {
  const { data, error } = await supabaseServer
    .from("one_time_expenses")
    .select(`
      id,
      description,
      amount,
      currency,
      category,
      expense_date,
      accounts (
        name
      )
    `)
    .order("expense_date", { ascending: false })

  if (error) throw error
  return data
}

export async function addOneTimeExpense(
  payload: AddOneTimeExpenseInput
) {
  /* 1️⃣ Insert expense */
  const { data, error } = await supabaseServer
    .from("one_time_expenses")
    .insert({
      description: payload.description,
      amount: payload.amount,
      currency: payload.currency,
      category: payload.category,
      expense_date: payload.expenseDate,
      account_id: payload.accountId ?? null,
    })
    .select()
    .single()

  if (error) throw error

  /* 2️⃣ Deduct balance if account selected */
  if (payload.accountId) {
    await supabaseServer.rpc("decrement_balance", {
      acc_id: payload.accountId,
      amt: payload.amount,
    })
  }

  return data
}

export async function deleteOneTimeExpense(id: string) {
  /* 1️⃣ Fetch expense */
  const { data, error } = await supabaseServer
    .from("one_time_expenses")
    .select("account_id, amount")
    .eq("id", id)
    .single()

  if (error) throw error

  /* 2️⃣ Rollback balance */
  if (data.account_id) {
    await supabaseServer.rpc("increment_balance", {
      acc_id: data.account_id,
      amt: data.amount,
    })
  }

  /* 3️⃣ Delete expense */
  await supabaseServer
    .from("one_time_expenses")
    .delete()
    .eq("id", id)
}
