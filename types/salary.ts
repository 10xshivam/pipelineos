export type SalaryDB = {
  id: string;
  employee_name: string;
  amount: number;
  currency: string;
  salary_month: string;
  status: "pending" | "paid";
  payment_date: string | null;
  accounts:
    | {
        name: string;
      }[]
    | null;
};

export type AddSalaryInput = {
  employeeName: string;
  amount: number;
  currency: string;
  salaryMonth: string; // YYYY-MM
  paymentDate?: string;
  status: "pending" | "paid";
  accountId?: string;
};
