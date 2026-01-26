// Input payload for adding real income
export type AddRealIncomeInput = {
  acceptedIncomeId: string;
  accountId: string;
  amount: number;
  currency: string;
  receivedDate: string;
  paymentMethod?: string;
};

// Input payload for updating real income
export type UpdateRealIncomeInput = {
  id: string;
  accountId: string;
  amount: number;
  currency: string;
  receivedDate: string;
  paymentMethod?: string;
};

// Raw type from Supabase before normalization
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type RealIncomeRaw = {
  id: string;
  amount: number;
  currency: string;
  received_date: string;
  payment_method: string | null;
  account_id: string;
  accounts: any;
  accepted_income: any;
};

// Normalized type for internal use
export type RealIncome = {
  id: string;
  amount: number;
  currency: string;
  received_date: string;
  payment_method: string | null;
  account_id: string;
  accounts: {
    name: string;
    currency: string;
  } | null;
  accepted_income: {
    invoice_number: string;
    pipeline_projects: {
      id: string;
      project_name: string;
      client_name: string;
    } | null;
    pipeline_milestones: {
      id: string;
      name: string;
    } | null;
  } | null;
};

// Grouped milestone for real income display
export type RealIncomeMilestone = {
  id: string; // payment id
  milestoneId: string;
  name: string;
  amount: number;
  currency: string;
  receivedDate: string;
  paymentMethod: string | null;
  accountId: string;
};

// Grouped project for real income table
export type RealIncomeGroupedProject = {
  projectId: string;
  projectName: string;
  clientName: string;
  totalAmount: number;
  currency: string;
  hasMilestones: boolean;
  milestones: RealIncomeMilestone[];
  // For whole project payment (no milestones)
  projectIncome?: {
    id: string;
    receivedDate: string;
    paymentMethod: string | null;
    accountId: string;
  };
};

// Account type for dropdown
export type Account = {
  id: string;
  name: string;
  currency: string;
};

// Unpaid accepted invoice for dropdown
export type UnpaidAcceptedInvoice = {
  id: string;
  invoice_number: string;
  amount: number;
  currency: string;
  project_name: string;
  milestone_name: string | null;
};
