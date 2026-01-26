export type SubscriptionDB = {
  id: string;
  name: string;
  amount: number;
  currency: string;
  billing_cycle: "monthly" | "yearly" | "quarterly";
  next_billing_date: string;
  accounts:
    | {
        name: string;
      }[]
    | null;
};

export type AddSubscriptionInput = {
  name: string;
  amount: number;
  currency: string;
  billingCycle: "monthly" | "yearly" | "quarterly";
  nextBillingDate: string;
  accountId?: string;
};
