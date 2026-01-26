import { supabaseServer } from "@/services/supabase/server";
import { AddCurrencyInput } from "@/types/currency";

export async function getCurrencies() {
  const { data, error } = await supabaseServer
    .from("currencies")
    .select("id, code, name, symbol, rate")
    .order("code");

  if (error) throw error;
  return data;
}

export async function addCurrency(payload: AddCurrencyInput) {
  const { error } = await supabaseServer.from("currencies").insert(payload);

  if (error) throw error;
}

export async function deleteCurrency(id: string) {
  const { data: settings } = await supabaseServer
    .from("settings")
    .select("default_currency")
    .single();

  const { data: currency } = await supabaseServer
    .from("currencies")
    .select("code")
    .eq("id", id)
    .single();

  if (currency?.code === settings?.default_currency) {
    throw new Error("Cannot delete default currency");
  }

  await supabaseServer.from("currencies").delete().eq("id", id);
}

export async function getDefaultCurrency() {
  const { data, error } = await supabaseServer
    .from("settings")
    .select("default_currency")
    .single();

  if (error) throw error;
  return data.default_currency;
}

export async function setDefaultCurrency(code: string) {
  // First get the settings record id
  const { data: settings } = await supabaseServer
    .from("settings")
    .select("id")
    .single();

  if (settings?.id) {
    // Update existing settings
    const { error } = await supabaseServer
      .from("settings")
      .update({ default_currency: code })
      .eq("id", settings.id);

    if (error) throw error;
  } else {
    // Insert new settings if none exists
    const { error } = await supabaseServer
      .from("settings")
      .insert({ default_currency: code });

    if (error) throw error;
  }
}
