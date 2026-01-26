"use server"

import {
  getAccounts,
  addAccount,
  deleteAccount,
} from "@/services/account.service"

import { AddAccountInput } from "@/types/account"
import { revalidatePath } from "next/cache"

/* READ */
export async function fetchAccountsAction() {
  return getAccounts()
}

/* CREATE */
export async function addAccountAction(
  payload: AddAccountInput
) {
  await addAccount(payload)
  revalidatePath("/dashboard/settings")
}

/* DELETE */
export async function deleteAccountAction(id: string) {
  await deleteAccount(id)
  revalidatePath("/dashboard/settings")
}
