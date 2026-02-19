import type { Instance } from "../models/instance.js";
import { CursorIterator } from "../pagination.js";
import { BaseResource } from "./base.js";

export class InstancesResource extends BaseResource {
  list(options?: {
    clientId?: string;
    serviceType?: string;
    syncStatus?: string;
    page?: number;
    perPage?: number;
  }): CursorIterator<Instance> {
    const params: Record<string, string | number> = {};
    if (options?.clientId !== undefined) params.company_id = options.clientId;
    if (options?.serviceType !== undefined) params.service_type = options.serviceType;
    if (options?.syncStatus !== undefined) params.sync_status = options.syncStatus;
    if (options?.page !== undefined) params.page = options.page;
    if (options?.perPage !== undefined) params.per_page = options.perPage;
    return new CursorIterator<Instance>({
      transport: this._transport,
      path: "instances",
      params,
    });
  }

  async get(instanceId: string): Promise<Instance> {
    const response = await this._get(`instances/${instanceId}`);
    const body = (await response.json()) as { data: Instance };
    return body.data;
  }

  async create(options: {
    clientId: string;
    name: string;
    baseUrl: string;
    apiKey: string;
    serviceType?: string;
  }): Promise<Instance> {
    const json: Record<string, unknown> = {
      company_id: options.clientId,
      name: options.name,
      base_url: options.baseUrl,
      api_key: options.apiKey,
    };
    if (options.serviceType !== undefined) json.service_type = options.serviceType;
    const response = await this._post("instances", { json });
    const body = (await response.json()) as { data: Instance };
    return body.data;
  }

  async update(
    instanceId: string,
    options: {
      name?: string;
      baseUrl?: string;
      apiKey?: string;
      serviceType?: string;
    },
  ): Promise<Instance> {
    const json: Record<string, unknown> = {};
    if (options.name !== undefined) json.name = options.name;
    if (options.baseUrl !== undefined) json.base_url = options.baseUrl;
    if (options.apiKey !== undefined) json.api_key = options.apiKey;
    if (options.serviceType !== undefined) json.service_type = options.serviceType;
    const response = await this._patch(`instances/${instanceId}`, json);
    const body = (await response.json()) as { data: Instance };
    return body.data;
  }

  async delete(instanceId: string): Promise<void> {
    await this._delete(`instances/${instanceId}`);
  }

  async sync(
    instanceId: string,
    options?: { syncType?: string },
  ): Promise<Record<string, unknown>> {
    const json: Record<string, unknown> = {};
    if (options?.syncType !== undefined) json.sync_type = options.syncType;
    const response = await this._post(`instances/${instanceId}/sync`, { json });
    return (await response.json()) as Record<string, unknown>;
  }

  async syncAll(options?: {
    syncType?: string;
    clientId?: string;
    serviceType?: string;
  }): Promise<Record<string, unknown>> {
    const json: Record<string, unknown> = {};
    if (options?.syncType !== undefined) json.sync_type = options.syncType;
    if (options?.clientId !== undefined) json.company_id = options.clientId;
    if (options?.serviceType !== undefined) json.service_type = options.serviceType;
    const response = await this._post("instances/sync_all", { json });
    return (await response.json()) as Record<string, unknown>;
  }
}
