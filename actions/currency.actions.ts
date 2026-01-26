"use server"

import {
  getCurrencies,
  addCurrency,
  deleteCurrency,
  getDefaultCurrency,
  setDefaultCurrency,
} from "@/services/currency.service"

import { AddCurrencyInput } from "@/types/currency"
import { revalidatePath } from "next/cache"

/* READ */
export async function fetchCurrenciesAction() {
  return getCurrencies()
}

export async function fetchDefaultCurrencyAction() {
  return getDefaultCurrency()
}

/* CREATE */
export async function addCurrencyAction(
  payload: AddCurrencyInput
) {
  await addCurrency(payload)
  revalidatePath("/dashboard/settings")
}

/* DELETE */
export async function deleteCurrencyAction(id: string) {
  await deleteCurrency(id)
  revalidatePath("/dashboard/settings")
}

/* UPDATE DEFAULT */
export async function setDefaultCurrencyAction(code: string) {
  await setDefaultCurrency(code)
  revalidatePath("/dashboard")
}
