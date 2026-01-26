import { z } from "zod";

export const addSubscriptionSchema = z.object({
  name: z.string().min(1, "Subscription name is required"),
  amount: z.coerce.number().min(0.01, "Amount must be greater than 0"),
  currency: z.string().min(1, "Currency is required"),
  billingCycle: z.enum(["monthly", "yearly", "quarterly"]),
  nextBillingDate: z.date(),
  accountId: z.string().optional(),
});

export type AddSubscriptionFormValues = z.infer<typeof addSubscriptionSchema>;
