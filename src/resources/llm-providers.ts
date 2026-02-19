import type { LlmProvider } from "../models/llm-provider.js";
import { CursorIterator } from "../pagination.js";
import { BaseResource } from "./base.js";

export class LlmProvidersResource extends BaseResource {
  list(options?: {
    page?: number;
    perPage?: number;
  }): CursorIterator<LlmProvider> {
    const params: Record<string, string | number> = {};
    if (options?.page !== undefined) params.page = options.page;
    if (options?.perPage !== undefined) params.per_page = options.perPage;
    return new CursorIterator<LlmProvider>({
      transport: this._transport,
      path: "llm_providers",
      params,
    });
  }

  async get(providerId: string): Promise<LlmProvider> {
    const response = await this._get(`llm_providers/${providerId}`);
    const body = (await response.json()) as { data: LlmProvider };
    return body.data;
  }

  async create(options: {
    name: string;
    providerType: string;
    apiKey: string;
    organizationId?: string;
    config?: Record<string, unknown>;
  }): Promise<LlmProvider> {
    const json: Record<string, unknown> = {
      name: options.name,
      provider_type: options.providerType,
      api_key: options.apiKey,
    };
    if (options.organizationId !== undefined) json.organization_id = options.organizationId;
    if (options.config !== undefined) json.config = options.config;
    const response = await this._post("llm_providers", { json });
    const body = (await response.json()) as { data: LlmProvider };
    return body.data;
  }

  async update(
    providerId: string,
    options: {
      name?: string;
      apiKey?: string;
      organizationId?: string;
      config?: Record<string, unknown>;
    },
  ): Promise<LlmProvider> {
    const json: Record<string, unknown> = {};
    if (options.name !== undefined) json.name = options.name;
    if (options.apiKey !== undefined) json.api_key = options.apiKey;
    if (options.organizationId !== undefined) json.organization_id = options.organizationId;
    if (options.config !== undefined) json.config = options.config;
    const response = await this._patch(`llm_providers/${providerId}`, json);
    const body = (await response.json()) as { data: LlmProvider };
    return body.data;
  }

  async delete(providerId: string): Promise<void> {
    await this._delete(`llm_providers/${providerId}`);
  }

  async sync(providerId: string): Promise<Record<string, unknown>> {
    const response = await this._post(`llm_providers/${providerId}/sync`);
    return (await response.json()) as Record<string, unknown>;
  }
}
