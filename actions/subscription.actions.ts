"use server"

import {
  getSubscriptions,
  addSubscription,
  deleteSubscription,
} from "@/services/subscription.service"

import { AddSubscriptionInput } from "@/types/subscription"
import { revalidatePath } from "next/cache"

/* READ */
export async function fetchSubscriptionsAction() {
  return getSubscriptions()
}

/* CREATE */
export async function addSubscriptionAction(
  payload: AddSubscriptionInput
) {
  await addSubscription(payload)
  revalidatePath("/dashboard/expenses")
}

/* DELETE */
export async function deleteSubscriptionAction(id: string) {
  await deleteSubscription(id)
  revalidatePath("/dashboard/expenses")
}
