import type { SyncHealthEntry, SyncRun } from "../models/sync-run.js";
import { CursorIterator } from "../pagination.js";
import { BaseResource } from "./base.js";

export class SyncRunsResource extends BaseResource {
  list(options?: {
    instanceId?: string;
    clientId?: string;
    syncType?: string;
    status?: string;
    startDate?: string;
    endDate?: string;
    page?: number;
    perPage?: number;
  }): CursorIterator<SyncRun> {
    const params: Record<string, string | number> = {};
    if (options?.instanceId !== undefined) params.instance_id = options.instanceId;
    if (options?.clientId !== undefined) params.client_id = options.clientId;
    if (options?.syncType !== undefined) params.sync_type = options.syncType;
    if (options?.status !== undefined) params.status = options.status;
    if (options?.startDate !== undefined) params.start_date = options.startDate;
    if (options?.endDate !== undefined) params.end_date = options.endDate;
    if (options?.page !== undefined) params.page = options.page;
    if (options?.perPage !== undefined) params.per_page = options.perPage;
    return new CursorIterator<SyncRun>({
      transport: this._transport,
      path: "sync_runs",
      params,
    });
  }

  async get(syncRunId: string): Promise<SyncRun> {
    const response = await this._get(`sync_runs/${syncRunId}`);
    const body = (await response.json()) as { data: SyncRun };
    return body.data;
  }

  async health(): Promise<SyncHealthEntry[]> {
    const response = await this._get("sync_health");
    const body = (await response.json()) as { data: SyncHealthEntry[] };
    return body.data;
  }
}
