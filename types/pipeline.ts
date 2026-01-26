// Pipeline types for database and API

// Database response types (snake_case to match Supabase)
export type PipelineMilestoneDB = {
  id: string;
  name: string;
  amount: number;
  date: string;
  status?: string;
};

export type PipelineProjectDB = {
  id: string;
  project_name: string;
  client_name: string;
  total_amount: number;
  currency: string;
  description: string | null;
  expected_date: string;
  status?: string;
  pipeline_milestones: PipelineMilestoneDB[];
};

// Input types for creating/updating (camelCase for API)
export type PipelineMilestoneInput = {
  name: string;
  amount: number;
  date: string;
};

export type AddPipelineInput = {
  projectName: string;
  clientName: string;
  totalAmount: number;
  currency: string;
  description?: string;
  expectedDate: string;
  milestones?: PipelineMilestoneInput[];
};

// Stage type for pipeline projects
export type PipelineStage = "pipeline" | "accepted" | "completed";
