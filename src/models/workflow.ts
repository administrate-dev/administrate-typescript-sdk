export interface WorkflowMetrics {
  executions_count: number;
  success_count: number;
  failure_count: number;
  success_rate: number | null;
  time_saved_minutes: number | null;
  [key: string]: unknown;
}

export interface Workflow {
  id: string;
  instance_id: string;
  instance_name: string;
  company_id: string;
  company_name: string;
  external_workflow_id: string | null;
  name: string;
  is_active: boolean;
  minutes_saved_per_success: number | null;
  minutes_saved_per_failure: number | null;
  metrics: WorkflowMetrics | null;
  created_at: string;
  updated_at: string;
  [key: string]: unknown;
}
