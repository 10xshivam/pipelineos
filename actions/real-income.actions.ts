"use server";

import {
  getRealIncome,
  addRealIncome,
  updateRealIncome,
  deleteRealIncome,
  getUnpaidAcceptedInvoices,
  getAccounts,
} from "@/services/real-income.service";

import { AddRealIncomeInput, UpdateRealIncomeInput } from "@/types/real-income";
import { revalidatePath } from "next/cache";

export async function fetchRealIncomeAction() {
  return getRealIncome();
}

export async function fetchUnpaidInvoicesAction() {
  return getUnpaidAcceptedInvoices();
}

export async function fetchAccountsAction() {
  return getAccounts();
}

export async function addRealIncomeAction(payload: AddRealIncomeInput) {
  await addRealIncome(payload);
  revalidatePath("/income");
}

export async function updateRealIncomeAction(payload: UpdateRealIncomeInput) {
  await updateRealIncome(payload);
  revalidatePath("/income");
}

export async function deleteRealIncomeAction(id: string) {
  await deleteRealIncome(id);
  revalidatePath("/income");
}
