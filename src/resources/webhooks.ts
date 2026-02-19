import type { Webhook } from "../models/webhook.js";
import { CursorIterator } from "../pagination.js";
import { BaseResource } from "./base.js";

export class WebhooksResource extends BaseResource {
  list(options?: {
    page?: number;
    perPage?: number;
  }): CursorIterator<Webhook> {
    const params: Record<string, string | number> = {};
    if (options?.page !== undefined) params.page = options.page;
    if (options?.perPage !== undefined) params.per_page = options.perPage;
    return new CursorIterator<Webhook>({
      transport: this._transport,
      path: "webhooks",
      params,
    });
  }

  async get(webhookId: string): Promise<Webhook> {
    const response = await this._get(`webhooks/${webhookId}`);
    const body = (await response.json()) as { data: Webhook };
    return body.data;
  }

  async create(options: {
    url: string;
    events: string[];
    description?: string;
    enabled?: boolean;
  }): Promise<Webhook> {
    const json: Record<string, unknown> = {
      url: options.url,
      events: options.events,
    };
    if (options.description !== undefined) json.description = options.description;
    if (options.enabled !== undefined) json.enabled = options.enabled;
    const response = await this._post("webhooks", { json });
    const body = (await response.json()) as { data: Webhook };
    return body.data;
  }

  async update(
    webhookId: string,
    options: {
      url?: string;
      events?: string[];
      description?: string;
      enabled?: boolean;
    },
  ): Promise<Webhook> {
    const json: Record<string, unknown> = {};
    if (options.url !== undefined) json.url = options.url;
    if (options.events !== undefined) json.events = options.events;
    if (options.description !== undefined) json.description = options.description;
    if (options.enabled !== undefined) json.enabled = options.enabled;
    const response = await this._patch(`webhooks/${webhookId}`, json);
    const body = (await response.json()) as { data: Webhook };
    return body.data;
  }

  async delete(webhookId: string): Promise<void> {
    await this._delete(`webhooks/${webhookId}`);
  }

  async regenerateSecret(webhookId: string): Promise<Webhook> {
    const response = await this._post(`webhooks/${webhookId}/regenerate_secret`);
    const body = (await response.json()) as { data: Webhook };
    return body.data;
  }
}
