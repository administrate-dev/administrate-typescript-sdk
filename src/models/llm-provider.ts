export interface LlmProviderMetrics {
  total_cost_cents: number;
  total_tokens: number;
  total_requests: number;
  [key: string]: unknown;
}

export interface LlmProvider {
  id: string;
  name: string;
  provider_type: string;
  organization_id: string | null;
  projects_count: number;
  sync_status: string | null;
  last_synced_at: string | null;
  last_sync_error: string | null;
  metrics: LlmProviderMetrics | null;
  created_at: string;
  updated_at: string;
  [key: string]: unknown;
}
