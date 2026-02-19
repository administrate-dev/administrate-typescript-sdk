import type { Account, MeResponse } from "../models/account.js";
import { BaseResource } from "./base.js";

export class AccountResource extends BaseResource {
  async me(): Promise<MeResponse> {
    const response = await this._get("me");
    return (await response.json()) as MeResponse;
  }

  async get(): Promise<Account> {
    const response = await this._get("account");
    const body = (await response.json()) as { data: Account };
    return body.data;
  }

  async update(options: {
    name?: string;
    billingEmail?: string;
    timezone?: string;
  }): Promise<Account> {
    const body: Record<string, unknown> = {};
    if (options.name !== undefined) body.name = options.name;
    if (options.billingEmail !== undefined) body.billing_email = options.billingEmail;
    if (options.timezone !== undefined) body.timezone = options.timezone;
    const response = await this._patch("account", body);
    const result = (await response.json()) as { data: Account };
    return result.data;
  }
}
