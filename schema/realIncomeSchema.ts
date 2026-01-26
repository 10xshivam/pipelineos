import { z } from "zod";

// Schema for adding real income form validation
export const addRealIncomeSchema = z.object({
  acceptedIncomeId: z.string().min(1, "Please select an invoice"),
  accountId: z.string().min(1, "Please select an account"),
  amount: z.coerce.number().positive("Amount must be positive"),
  currency: z.string().min(1, "Currency is required"),
  receivedDate: z.date({ message: "Received date is required" }),
  paymentMethod: z.string().optional(),
});

export type AddRealIncomeFormValues = z.infer<typeof addRealIncomeSchema>;

// Schema for editing real income form validation
export const editRealIncomeSchema = z.object({
  accountId: z.string().min(1, "Please select an account"),
  amount: z.coerce.number().positive("Amount must be positive"),
  currency: z.string().min(1, "Currency is required"),
  receivedDate: z.date({ message: "Received date is required" }),
  paymentMethod: z.string().optional(),
});

export type EditRealIncomeFormValues = z.infer<typeof editRealIncomeSchema>;
