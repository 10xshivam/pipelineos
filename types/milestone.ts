export type Milestone = {
  id: string;
  projectId: string;
  name: string;
  amount: number;
  date: string;
};

export type AddMilestoneInput = {
  projectId: string;
  name: string;
  amount: number;
  date: string;
};

export type UpdateMilestoneInput = {
  name?: string;
  amount?: number;
  date?: string;
};

// Database response type (snake_case)
export type MilestoneDB = {
  id: string;
  project_id: string;
  name: string;
  amount: number;
  date: string;
  status: string;
};
