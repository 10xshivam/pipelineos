import { z } from "zod";

export const milestoneSchema = z.object({
  name: z.string().min(1, "Milestone name is required"),
  amount: z.coerce.number().min(0, "Amount must be positive"),
  date: z.date(),
});

export const addPipelineSchema = z.object({
  projectName: z.string().min(1, "Project name is required"),
  clientName: z.string().min(1, "Client name is required"),
  totalAmount: z.coerce.number().min(0, "Amount must be positive"),
  currency: z.string().min(1, "Currency is required"),
  description: z.string().optional(),
  expectedDate: z.date(),
  milestones: z.array(milestoneSchema).optional(),
});

// Schema for editing pipeline (without milestones)
export const editPipelineSchema = z.object({
  projectName: z.string().min(1, "Project name is required"),
  clientName: z.string().min(1, "Client name is required"),
  totalAmount: z.coerce.number().min(0, "Amount must be positive"),
  currency: z.string().min(1, "Currency is required"),
  description: z.string().optional(),
  expectedDate: z.date(),
});

export type AddPipelineFormValues = z.infer<typeof addPipelineSchema>;
export type EditPipelineFormValues = z.infer<typeof editPipelineSchema>;
export type MilestoneFormValues = z.infer<typeof milestoneSchema>;
