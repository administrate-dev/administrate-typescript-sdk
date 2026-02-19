import type { Workflow } from "../models/workflow.js";
import { CursorIterator } from "../pagination.js";
import { BaseResource } from "./base.js";

export class WorkflowsResource extends BaseResource {
  list(options?: {
    clientId?: string;
    instanceId?: string;
    active?: boolean;
    search?: string;
    page?: number;
    perPage?: number;
  }): CursorIterator<Workflow> {
    const params: Record<string, string | number> = {};
    if (options?.clientId !== undefined) params.company_id = options.clientId;
    if (options?.instanceId !== undefined) params.instance_id = options.instanceId;
    if (options?.active !== undefined) params.active = String(options.active);
    if (options?.search !== undefined) params.search = options.search;
    if (options?.page !== undefined) params.page = options.page;
    if (options?.perPage !== undefined) params.per_page = options.perPage;
    return new CursorIterator<Workflow>({
      transport: this._transport,
      path: "workflows",
      params,
    });
  }

  async get(workflowId: string): Promise<Workflow> {
    const response = await this._get(`workflows/${workflowId}`);
    const body = (await response.json()) as { data: Workflow };
    return body.data;
  }

  async update(
    workflowId: string,
    options: {
      minutesSavedPerSuccess?: number;
      minutesSavedPerFailure?: number;
    },
  ): Promise<Workflow> {
    const json: Record<string, unknown> = {};
    if (options.minutesSavedPerSuccess !== undefined)
      json.minutes_saved_per_success = options.minutesSavedPerSuccess;
    if (options.minutesSavedPerFailure !== undefined)
      json.minutes_saved_per_failure = options.minutesSavedPerFailure;
    const response = await this._patch(`workflows/${workflowId}`, json);
    const body = (await response.json()) as { data: Workflow };
    return body.data;
  }
}
