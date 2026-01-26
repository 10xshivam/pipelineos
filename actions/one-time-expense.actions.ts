"use server"

import {
  getOneTimeExpenses,
  addOneTimeExpense,
  deleteOneTimeExpense,
} from "@/services/one-time-expense.service"

import { AddOneTimeExpenseInput } from "@/types/one-time-expense"
import { revalidatePath } from "next/cache"

/* READ */
export async function fetchOneTimeExpensesAction() {
  return getOneTimeExpenses()
}

/* CREATE */
export async function addOneTimeExpenseAction(
  payload: AddOneTimeExpenseInput
) {
  await addOneTimeExpense(payload)
  revalidatePath("/dashboard/expenses")
}

/* DELETE */
export async function deleteOneTimeExpenseAction(id: string) {
  await deleteOneTimeExpense(id)
  revalidatePath("/dashboard/expenses")
}
