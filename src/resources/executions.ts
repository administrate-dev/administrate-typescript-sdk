import type { Execution } from "../models/execution.js";
import { CursorIterator } from "../pagination.js";
import { BaseResource } from "./base.js";

export class ExecutionsResource extends BaseResource {
  list(options?: {
    clientId?: string;
    instanceId?: string;
    workflowId?: string;
    status?: string;
    errorCategory?: string;
    startDate?: string;
    endDate?: string;
    errorsOnly?: boolean;
    page?: number;
    perPage?: number;
  }): CursorIterator<Execution> {
    const params: Record<string, string | number> = {};
    if (options?.clientId !== undefined) params.client_id = options.clientId;
    if (options?.instanceId !== undefined) params.instance_id = options.instanceId;
    if (options?.workflowId !== undefined) params.workflow_id = options.workflowId;
    if (options?.status !== undefined) params.status = options.status;
    if (options?.errorCategory !== undefined) params.error_category = options.errorCategory;
    if (options?.startDate !== undefined) params.start_date = options.startDate;
    if (options?.endDate !== undefined) params.end_date = options.endDate;
    if (options?.errorsOnly !== undefined) params.errors_only = String(options.errorsOnly);
    if (options?.page !== undefined) params.page = options.page;
    if (options?.perPage !== undefined) params.per_page = options.perPage;
    return new CursorIterator<Execution>({
      transport: this._transport,
      path: "executions",
      params,
    });
  }

  async get(executionId: string): Promise<Execution> {
    const response = await this._get(`executions/${executionId}`);
    const body = (await response.json()) as { data: Execution };
    return body.data;
  }
}
