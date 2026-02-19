export interface Execution {
  id: string;
  workflow_id: string;
  workflow_name: string;
  instance_id: string;
  instance_name: string;
  client_id: string;
  client_name: string;
  external_execution_id: string | null;
  status: string;
  started_at: string | null;
  finished_at: string | null;
  duration_ms: number | null;
  duration_seconds: number | null;
  error_category: string | null;
  error_message: string | null;
  error_payload: unknown | null;
  created_at: string;
  [key: string]: unknown;
}
