import type { ApiToken } from "../models/api-token.js";
import { CursorIterator } from "../pagination.js";
import { BaseResource } from "./base.js";

export class ApiTokensResource extends BaseResource {
  list(options?: {
    page?: number;
    perPage?: number;
  }): CursorIterator<ApiToken> {
    const params: Record<string, string | number> = {};
    if (options?.page !== undefined) params.page = options.page;
    if (options?.perPage !== undefined) params.per_page = options.perPage;
    return new CursorIterator<ApiToken>({
      transport: this._transport,
      path: "api_tokens",
      params,
    });
  }

  async get(tokenId: string): Promise<ApiToken> {
    const response = await this._get(`api_tokens/${tokenId}`);
    const body = (await response.json()) as { data: ApiToken };
    return body.data;
  }

  async create(options: {
    name: string;
    permission?: string;
    ipAllowlist?: string[];
    expiresIn?: string;
  }): Promise<ApiToken> {
    const json: Record<string, unknown> = { name: options.name };
    if (options.permission !== undefined) json.permission = options.permission;
    if (options.ipAllowlist !== undefined) json.ip_allowlist = options.ipAllowlist;
    if (options.expiresIn !== undefined) json.expires_in = options.expiresIn;
    const response = await this._post("api_tokens", { json });
    const body = (await response.json()) as { data: ApiToken };
    return body.data;
  }

  async update(
    tokenId: string,
    options: {
      name?: string;
      ipAllowlist?: string[];
    },
  ): Promise<ApiToken> {
    const json: Record<string, unknown> = {};
    if (options.name !== undefined) json.name = options.name;
    if (options.ipAllowlist !== undefined) json.ip_allowlist = options.ipAllowlist;
    const response = await this._patch(`api_tokens/${tokenId}`, json);
    const body = (await response.json()) as { data: ApiToken };
    return body.data;
  }

  async delete(tokenId: string): Promise<void> {
    await this._delete(`api_tokens/${tokenId}`);
  }
}
