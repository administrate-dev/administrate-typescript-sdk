import type { LlmProject } from "../models/llm-project.js";
import { CursorIterator } from "../pagination.js";
import { BaseResource } from "./base.js";

export class LlmProjectsResource extends BaseResource {
  list(
    providerId: string,
    options?: {
      page?: number;
      perPage?: number;
    },
  ): CursorIterator<LlmProject> {
    const params: Record<string, string | number> = {};
    if (options?.page !== undefined) params.page = options.page;
    if (options?.perPage !== undefined) params.per_page = options.perPage;
    return new CursorIterator<LlmProject>({
      transport: this._transport,
      path: `llm_providers/${providerId}/llm_projects`,
      params,
    });
  }

  async update(
    providerId: string,
    projectId: string,
    options: {
      clientId?: string;
    },
  ): Promise<LlmProject> {
    const json: Record<string, unknown> = {};
    if (options.clientId !== undefined) json.client_id = options.clientId;
    const response = await this._patch(
      `llm_providers/${providerId}/llm_projects/${projectId}`,
      json,
    );
    const body = (await response.json()) as { data: LlmProject };
    return body.data;
  }
}
