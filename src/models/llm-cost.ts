export interface LlmCostSummary {
  total_cost_cents: number;
  total_tokens: number;
  total_input_tokens: number;
  total_output_tokens: number;
  total_requests: number;
  providers_count: number;
  [key: string]: unknown;
}

export interface LlmCostByProvider {
  id: string;
  name: string;
  provider_type: string;
  cost_cents: number;
  tokens: number;
  requests: number;
  [key: string]: unknown;
}

export interface LlmCostModel {
  model: string;
  cost_cents: number;
  tokens: number;
  requests: number;
  [key: string]: unknown;
}

export interface LlmCostDaily {
  date: string;
  cost_cents: number;
  tokens: number;
  [key: string]: unknown;
}

export interface LlmCostSummaryData {
  summary: LlmCostSummary;
  providers: LlmCostByProvider[];
  models: LlmCostModel[];
  daily: LlmCostDaily[];
  [key: string]: unknown;
}

export interface LlmCostSummaryMeta {
  start_date: string;
  end_date: string;
  [key: string]: unknown;
}

export interface LlmCostByClient {
  id: string;
  name: string;
  cost_cents: number;
  tokens: number;
  [key: string]: unknown;
}
