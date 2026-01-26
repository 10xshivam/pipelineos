import { z } from "zod";

// Schema for adding accepted income form validation
export const addAcceptedIncomeSchema = z.object({
  projectId: z.string().min(1, "Please select a project"),
  milestoneId: z.string().optional(), // "full_project" or milestone id
  invoiceNumber: z.string().min(1, "Invoice number is required"),
  amount: z.coerce.number().positive("Amount must be positive"),
  currency: z.string().min(1, "Currency is required"),
  dueDate: z.date({ message: "Due date is required" }),
});

export type AddAcceptedIncomeFormValues = z.infer<
  typeof addAcceptedIncomeSchema
>;

// Schema for editing accepted income form validation
export const editAcceptedIncomeSchema = z.object({
  invoiceNumber: z.string().min(1, "Invoice number is required"),
  amount: z.coerce.number().positive("Amount must be positive"),
  currency: z.string().min(1, "Currency is required"),
  dueDate: z.date({ message: "Due date is required" }),
});

export type EditAcceptedIncomeFormValues = z.infer<
  typeof editAcceptedIncomeSchema
>;
