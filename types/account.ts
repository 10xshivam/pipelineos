export type AccountDB = {
  id: string;
  name: string;
  type: "bank" | "cash" | "credit_card";
  currency: string;
  balance: number;
};

export type AddAccountInput = {
  name: string;
  type: "bank" | "cash" | "credit_card";
  currency: string;
  initialBalance: number;
};
