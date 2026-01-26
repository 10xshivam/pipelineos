import { z } from "zod";

export const addAccountSchema = z.object({
  name: z.string().min(1, "Account name is required"),
  type: z.enum(["bank", "cash", "credit_card"]),
  currency: z.string().min(1, "Currency is required"),
  initialBalance: z.coerce.number().min(0, "Balance must be 0 or greater"),
});

export type AddAccountFormValues = z.infer<typeof addAccountSchema>;
