export interface InstanceMetrics {
  executions_count: number;
  success_rate: number | null;
  [key: string]: unknown;
}

export interface Instance {
  id: string;
  service_type: string;
  company_id: string;
  company_name: string;
  name: string;
  base_url: string;
  workflows_count: number;
  sync_status: string;
  last_synced_at: string | null;
  last_workflows_synced_at: string | null;
  last_executions_synced_at: string | null;
  last_sync_error: string | null;
  metrics: InstanceMetrics | null;
  created_at: string;
  updated_at: string;
  [key: string]: unknown;
}
