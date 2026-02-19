import type { Client } from "../models/client.js";
import { CursorIterator } from "../pagination.js";
import { BaseResource } from "./base.js";

export class ClientsResource extends BaseResource {
  list(options?: {
    page?: number;
    perPage?: number;
  }): CursorIterator<Client> {
    const params: Record<string, string | number> = {};
    if (options?.page !== undefined) params.page = options.page;
    if (options?.perPage !== undefined) params.per_page = options.perPage;
    return new CursorIterator<Client>({
      transport: this._transport,
      path: "clients",
      params,
    });
  }

  async get(clientId: string): Promise<Client> {
    const response = await this._get(`clients/${clientId}`);
    const body = (await response.json()) as { data: Client };
    return body.data;
  }

  async create(options: {
    name: string;
    code?: string;
    notes?: string;
    timezone?: string;
    contactFirstName?: string;
    contactLastName?: string;
    contactEmail?: string;
    contactPhone?: string;
  }): Promise<Client> {
    const json: Record<string, unknown> = { name: options.name };
    if (options.code !== undefined) json.code = options.code;
    if (options.notes !== undefined) json.notes = options.notes;
    if (options.timezone !== undefined) json.timezone = options.timezone;
    if (options.contactFirstName !== undefined) json.contact_first_name = options.contactFirstName;
    if (options.contactLastName !== undefined) json.contact_last_name = options.contactLastName;
    if (options.contactEmail !== undefined) json.contact_email = options.contactEmail;
    if (options.contactPhone !== undefined) json.contact_phone = options.contactPhone;
    const response = await this._post("clients", { json });
    const body = (await response.json()) as { data: Client };
    return body.data;
  }

  async update(
    clientId: string,
    options: {
      name?: string;
      code?: string;
      notes?: string;
      timezone?: string;
      contactFirstName?: string;
      contactLastName?: string;
      contactEmail?: string;
      contactPhone?: string;
    },
  ): Promise<Client> {
    const json: Record<string, unknown> = {};
    if (options.name !== undefined) json.name = options.name;
    if (options.code !== undefined) json.code = options.code;
    if (options.notes !== undefined) json.notes = options.notes;
    if (options.timezone !== undefined) json.timezone = options.timezone;
    if (options.contactFirstName !== undefined) json.contact_first_name = options.contactFirstName;
    if (options.contactLastName !== undefined) json.contact_last_name = options.contactLastName;
    if (options.contactEmail !== undefined) json.contact_email = options.contactEmail;
    if (options.contactPhone !== undefined) json.contact_phone = options.contactPhone;
    const response = await this._patch(`clients/${clientId}`, json);
    const body = (await response.json()) as { data: Client };
    return body.data;
  }

  async delete(clientId: string): Promise<void> {
    await this._delete(`clients/${clientId}`);
  }
}
