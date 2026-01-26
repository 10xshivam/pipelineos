// Input payload for adding accepted income
export type AddAcceptedIncomeInput = {
  projectId: string;
  milestoneId?: string;
  invoiceNumber: string;
  amount: number;
  currency: string;
  dueDate: string;
};

// Input payload for updating accepted income
export type UpdateAcceptedIncomeInput = {
  id: string;
  invoiceNumber: string;
  amount: number;
  currency: string;
  dueDate: string;
};

// Milestone type for accepted income dialog
export type Milestone = {
  id: string;
  name: string;
  amount: number;
  status: string;
};

// Project with milestones type for accepted income dialog
export type ProjectWithMilestones = {
  id: string;
  project_name: string;
  client_name: string;
  total_amount: number;
  currency: string;
  status: string;
  pipeline_milestones: Milestone[] | Milestone | null;
};

// Props for AddAcceptedIncomeDialog component
export interface AddAcceptedIncomeDialogProps {
  children?: React.ReactNode;
  onSuccess?: () => void;
}

// Raw type for accepted income data from Supabase (before normalization)
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AcceptedIncomeRaw = {
  id: string;
  invoice_number: string;
  amount: number;
  currency: string;
  due_date: string;
  pipeline_projects: any;
  pipeline_milestones: any;
};

// Normalized type for accepted income (after processing)
export type AcceptedIncome = {
  id: string;
  invoice_number: string;
  amount: number;
  currency: string;
  due_date: string;
  pipeline_projects: {
    project_name: string;
    client_name: string;
  } | null;
  pipeline_milestones: {
    name: string;
  } | null;
};

// Grouped milestone info for display in accepted table
export type GroupedMilestone = {
  id: string;
  name: string;
  amount: number;
  currency: string;
  invoiceNumber: string;
  dueDate: string;
};

// Project income info for whole project acceptance
export type ProjectIncomeInfo = {
  id: string;
  invoiceNumber: string;
  dueDate: string;
};

// Grouped project structure for display in accepted table
export type GroupedProject = {
  projectName: string;
  clientName: string;
  totalAmount: number;
  currency: string;
  hasMilestones: boolean;
  milestones: GroupedMilestone[];
  projectIncome?: ProjectIncomeInfo;
};
