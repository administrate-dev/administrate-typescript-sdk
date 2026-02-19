import type {
  LlmCostByClient,
  LlmCostByProvider,
  LlmCostSummaryData,
  LlmCostSummaryMeta,
} from "../models/llm-cost.js";
import { BaseResource } from "./base.js";

export interface LlmCostSummaryResponse {
  data: LlmCostSummaryData;
  meta: LlmCostSummaryMeta;
}

export interface LlmCostByClientResponse {
  data: LlmCostByClient[];
  meta: LlmCostSummaryMeta;
}

export interface LlmCostByProviderResponse {
  data: LlmCostByProvider[];
  meta: LlmCostSummaryMeta;
}

function dateParams(
  startDate?: string,
  endDate?: string,
): Record<string, string | number> | undefined {
  const params: Record<string, string | number> = {};
  if (startDate !== undefined) params.start_date = startDate;
  if (endDate !== undefined) params.end_date = endDate;
  return Object.keys(params).length > 0 ? params : undefined;
}

export class LlmCostsResource extends BaseResource {
  async summary(options?: {
    startDate?: string;
    endDate?: string;
  }): Promise<LlmCostSummaryResponse> {
    const response = await this._get(
      "llm_costs",
      dateParams(options?.startDate, options?.endDate),
    );
    const body = (await response.json()) as LlmCostSummaryResponse;
    return body;
  }

  async byClient(options?: {
    startDate?: string;
    endDate?: string;
  }): Promise<LlmCostByClientResponse> {
    const response = await this._get(
      "llm_costs/by_client",
      dateParams(options?.startDate, options?.endDate),
    );
    return (await response.json()) as LlmCostByClientResponse;
  }

  async byProvider(options?: {
    startDate?: string;
    endDate?: string;
  }): Promise<LlmCostByProviderResponse> {
    const response = await this._get(
      "llm_costs/by_provider",
      dateParams(options?.startDate, options?.endDate),
    );
    return (await response.json()) as LlmCostByProviderResponse;
  }
}
