"use server";

import {
  getAcceptedIncome,
  addAcceptedIncome,
  updateAcceptedIncome,
  deleteAcceptedIncome,
  getEligibleForAcceptance,
} from "@/services/accepted.service";

import {
  AddAcceptedIncomeInput,
  UpdateAcceptedIncomeInput,
} from "@/types/accepted";
import { revalidatePath } from "next/cache";

/* READ */
export async function fetchAcceptedIncomeAction() {
  return getAcceptedIncome();
}

/* CREATE */
export async function addAcceptedIncomeAction(payload: AddAcceptedIncomeInput) {
  await addAcceptedIncome(payload);
  revalidatePath("/dashboard/income");
}

/* UPDATE */
export async function updateAcceptedIncomeAction(
  payload: UpdateAcceptedIncomeInput,
) {
  await updateAcceptedIncome(payload);
  revalidatePath("/dashboard/income");
}

/* DELETE */
export async function deleteAcceptedIncomeAction(id: string) {
  await deleteAcceptedIncome(id);
  revalidatePath("/dashboard/income");
}

/* GET ELIGIBLE */
export async function fetchEligibleForAcceptanceAction() {
  return getEligibleForAcceptance();
}
