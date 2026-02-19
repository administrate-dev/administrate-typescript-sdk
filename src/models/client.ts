export interface ClientMetrics {
  executions_count: number;
  success_rate: number | null;
  failure_count: number;
  time_saved_minutes: number | null;
  [key: string]: unknown;
}

export interface Client {
  id: string;
  name: string;
  code: string | null;
  notes: string | null;
  timezone: string | null;
  effective_timezone: string | null;
  contact_first_name: string | null;
  contact_last_name: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  n8n_instances_count: number;
  metrics: ClientMetrics | null;
  created_at: string;
  updated_at: string;
  [key: string]: unknown;
}
