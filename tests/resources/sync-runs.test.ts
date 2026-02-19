import { describe, it, expect, vi } from "vitest";
import { Administrate } from "../../src/index.js";
import { jsonResponse, paginatedResponse, TEST_API_KEY } from "../helpers.js";

const SYNC_RUN_DATA = {
  id: "syn_123",
  instance_id: "n8n_456",
  instance_name: "Prod n8n",
  sync_type: "workflows",
  status: "completed",
  started_at: "2025-01-15T10:00:00Z",
  finished_at: "2025-01-15T10:00:30Z",
  duration_seconds: 30.0,
  records_created: 5,
  records_updated: 10,
  error_message: null,
  created_at: "2025-01-15T10:00:00Z",
};

const HEALTH_DATA = [
  {
    instance_id: "n8n_456",
    instance_name: "Prod n8n",
    client_id: "com_789",
    client_name: "Acme Corp",
    sync_status: "ok",
    last_sync_error: null,
    workflows: {
      last_synced_at: "2025-01-15T10:00:00Z",
      last_run: SYNC_RUN_DATA,
    },
    executions: {
      last_synced_at: "2025-01-15T10:00:00Z",
      last_run: null,
    },
  },
];

describe("SyncRunsResource", () => {
  it("list()", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse(paginatedResponse([SYNC_RUN_DATA])));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    const runs = [];
    for await (const r of client.syncRuns.list()) runs.push(r);
    expect(runs).toHaveLength(1);
    expect(runs[0].sync_type).toBe("workflows");
    expect(runs[0].records_created).toBe(5);
  });

  it("get()", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse({ data: SYNC_RUN_DATA }));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    const run = await client.syncRuns.get("syn_123");
    expect(run.id).toBe("syn_123");
    expect(run.status).toBe("completed");
  });

  it("health()", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse({ data: HEALTH_DATA }));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    const entries = await client.syncRuns.health();
    expect(entries).toHaveLength(1);
    expect(entries[0].instance_id).toBe("n8n_456");
    expect(entries[0].sync_status).toBe("ok");
    expect(entries[0].workflows.last_run).not.toBeNull();
    expect(entries[0].workflows.last_run!.records_created).toBe(5);
    expect(entries[0].executions.last_run).toBeNull();
  });
});
