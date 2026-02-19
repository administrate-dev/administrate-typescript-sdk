export interface LlmProject {
  id: string;
  external_id: string | null;
  name: string;
  client_id: string | null;
  client_name: string | null;
  total_cost_cents: number;
  total_tokens: number;
  created_at: string;
  updated_at: string;
  [key: string]: unknown;
}
