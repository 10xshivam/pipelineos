import { z } from "zod";

export const addCurrencySchema = z.object({
  code: z
    .string()
    .min(1, "Currency code is required")
    .max(3, "Currency code must be 3 characters or less"),
  name: z.string().min(1, "Currency name is required"),
  symbol: z.string().min(1, "Symbol is required"),
  rate: z.coerce.number().min(0.0001, "Rate must be greater than 0"),
});

export type AddCurrencyFormValues = z.infer<typeof addCurrencySchema>;
