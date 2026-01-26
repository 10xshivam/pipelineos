import { z } from "zod";

export const addOneTimeExpenseSchema = z.object({
  description: z.string().min(1, "Description is required"),
  amount: z.coerce.number().min(0.01, "Amount must be greater than 0"),
  currency: z.string().min(1, "Currency is required"),
  category: z.string().min(1, "Category is required"),
  expenseDate: z.date(),
  accountId: z.string().optional(),
});

export type AddOneTimeExpenseFormValues = z.infer<
  typeof addOneTimeExpenseSchema
>;
