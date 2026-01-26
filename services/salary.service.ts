import { supabaseServer } from "@/services/supabase/server"

export async function getSalaries() {
  const { data, error } = await supabaseServer
    .from("salaries")
    .select(`
      id,
      employee_name,
      amount,
      currency,
      salary_month,
      status,
      payment_date,
      accounts (
        name
      )
    `)
    .order("salary_month", { ascending: false })

  if (error) throw error
  return data
}

import { AddSalaryInput } from "@/types/salary"

export async function addSalary(
  payload: AddSalaryInput
) {
  const { error } = await supabaseServer
    .from("salaries")
    .insert({
      employee_name: payload.employeeName,
      amount: payload.amount,
      currency: payload.currency,
      salary_month: payload.salaryMonth,
      payment_date: payload.paymentDate ?? null,
      status: payload.status,
      account_id: payload.accountId ?? null,
    })

  if (error) throw error
}

export async function markSalaryAsPaid(
  salaryId: string,
  accountId: string,
  paymentDate: string
) {
  /* 1️⃣ Fetch salary */
  const { data, error } = await supabaseServer
    .from("salaries")
    .select("amount, status")
    .eq("id", salaryId)
    .single()

  if (error || data.status === "paid") {
    throw new Error("Invalid salary status")
  }

  /* 2️⃣ Update salary */
  await supabaseServer
    .from("salaries")
    .update({
      status: "paid",
      payment_date: paymentDate,
      account_id: accountId,
    })
    .eq("id", salaryId)

  /* 3️⃣ Deduct balance */
  await supabaseServer.rpc("decrement_balance", {
    acc_id: accountId,
    amt: data.amount,
  })
}

export async function deleteSalary(salaryId: string) {
  /* 1️⃣ Fetch salary */
  const { data, error } = await supabaseServer
    .from("salaries")
    .select("amount, status, account_id")
    .eq("id", salaryId)
    .single()

  if (error) throw error

  /* 2️⃣ Rollback if paid */
  if (data.status === "paid" && data.account_id) {
    await supabaseServer.rpc("increment_balance", {
      acc_id: data.account_id,
      amt: data.amount,
    })
  }

  /* 3️⃣ Delete salary */
  await supabaseServer
    .from("salaries")
    .delete()
    .eq("id", salaryId)
}
