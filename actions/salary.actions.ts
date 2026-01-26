"use server"

import {
  getSalaries,
  addSalary,
  markSalaryAsPaid,
  deleteSalary,
} from "@/services/salary.service"

import { AddSalaryInput } from "@/types/salary"
import { revalidatePath } from "next/cache"

export async function fetchSalariesAction() {
  return getSalaries()
}

export async function addSalaryAction(
  payload: AddSalaryInput
) {
  await addSalary(payload)
  revalidatePath("/dashboard/expenses")
}

export async function markSalaryPaidAction(
  salaryId: string,
  accountId: string,
  paymentDate: string
) {
  await markSalaryAsPaid(salaryId, accountId, paymentDate)
  revalidatePath("/dashboard/expenses")
}

export async function deleteSalaryAction(salaryId: string) {
  await deleteSalary(salaryId)
  revalidatePath("/dashboard/expenses")
}
