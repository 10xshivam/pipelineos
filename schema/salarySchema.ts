import { z } from "zod";

export const addSalarySchema = z.object({
  employeeName: z.string().min(1, "Employee name is required"),
  amount: z.coerce.number().min(0.01, "Amount must be greater than 0"),
  currency: z.string().min(1, "Currency is required"),
  salaryMonth: z.date(),
  paymentDate: z.date().optional(),
  status: z.enum(["pending", "paid"]),
  accountId: z.string().optional(),
});

export type AddSalaryFormValues = z.infer<typeof addSalarySchema>;
