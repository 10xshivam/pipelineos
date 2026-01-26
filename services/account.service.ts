import { supabaseServer } from "@/services/supabase/server"
import { AddAccountInput } from "@/types/account"

export async function getAccounts() {
  const { data, error } = await supabaseServer
    .from("accounts")
    .select("id, name, type, currency, balance")
    .order("created_at")

  if (error) throw error
  return data
}

export async function addAccount(payload: AddAccountInput) {
  const { error } = await supabaseServer
    .from("accounts")
    .insert({
      name: payload.name,
      type: payload.type,
      currency: payload.currency,
      balance: payload.initialBalance,
    })

  if (error) throw error
}

export async function deleteAccount(id: string) {
  await supabaseServer.from("accounts").delete().eq("id", id)
}
