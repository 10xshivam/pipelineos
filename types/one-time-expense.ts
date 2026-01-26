export type OneTimeExpenseDB = {
  id: string;
  description: string;
  amount: number;
  currency: string;
  category: string;
  expense_date: string;
  accounts:
    | {
        name: string;
      }[]
    | null;
};

export type AddOneTimeExpenseInput = {
  description: string;
  amount: number;
  currency: string;
  category: string;
  expenseDate: string;
  accountId?: string;
};
