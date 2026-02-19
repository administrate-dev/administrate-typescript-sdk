import type { Invitation, User } from "../models/user.js";
import { CursorIterator } from "../pagination.js";
import { BaseResource } from "./base.js";

export class UsersResource extends BaseResource {
  list(options?: {
    page?: number;
    perPage?: number;
  }): CursorIterator<User> {
    const params: Record<string, string | number> = {};
    if (options?.page !== undefined) params.page = options.page;
    if (options?.perPage !== undefined) params.per_page = options.perPage;
    return new CursorIterator<User>({
      transport: this._transport,
      path: "users",
      params,
    });
  }

  async get(userId: string): Promise<User> {
    const response = await this._get(`users/${userId}`);
    const body = (await response.json()) as { data: User };
    return body.data;
  }

  async invite(options: { email: string; role?: string }): Promise<Invitation> {
    const json: Record<string, unknown> = { email: options.email };
    if (options.role !== undefined) json.role = options.role;
    const response = await this._post("users/invite", { json });
    const body = (await response.json()) as { data: Invitation };
    return body.data;
  }

  async update(userId: string, options: { role: string }): Promise<User> {
    const response = await this._patch(`users/${userId}`, { role: options.role });
    const body = (await response.json()) as { data: User };
    return body.data;
  }

  async delete(userId: string): Promise<void> {
    await this._delete(`users/${userId}`);
  }
}
