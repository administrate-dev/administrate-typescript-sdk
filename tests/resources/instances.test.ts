import { describe, it, expect, vi } from "vitest";
import { Administrate } from "../../src/index.js";
import { jsonResponse, paginatedResponse, TEST_API_KEY } from "../helpers.js";

const INSTANCE_DATA = {
  id: "n8n_123",
  service_type: "n8n",
  company_id: "com_456",
  company_name: "Acme Corp",
  name: "Production n8n",
  base_url: "https://n8n.acme.com",
  workflows_count: 15,
  sync_status: "ok",
  last_synced_at: "2025-01-15T00:00:00Z",
  last_workflows_synced_at: "2025-01-15T00:00:00Z",
  last_executions_synced_at: "2025-01-15T00:00:00Z",
  last_sync_error: null,
  metrics: null,
  created_at: "2025-01-01T00:00:00Z",
  updated_at: "2025-01-01T00:00:00Z",
};

describe("InstancesResource", () => {
  it("list()", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse(paginatedResponse([INSTANCE_DATA])));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    const instances = [];
    for await (const i of client.instances.list()) instances.push(i);
    expect(instances).toHaveLength(1);
    expect(instances[0].name).toBe("Production n8n");
  });

  it("list() translates clientId to company_id", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse(paginatedResponse([INSTANCE_DATA])));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    for await (const _ of client.instances.list({ clientId: "com_456" })) { /* drain */ }
    const [url] = mockFetch.mock.calls[0];
    expect(String(url)).toContain("company_id=com_456");
  });

  it("get() with metrics", async () => {
    const dataWithMetrics = {
      ...INSTANCE_DATA,
      metrics: { executions_count: 100, success_rate: 0.98 },
    };
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse({ data: dataWithMetrics }));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    const instance = await client.instances.get("n8n_123");
    expect(instance.id).toBe("n8n_123");
    expect(instance.metrics).not.toBeNull();
    expect(instance.metrics!.success_rate).toBe(0.98);
  });

  it("create()", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse({ data: INSTANCE_DATA, message: "Created" }, 201));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    const instance = await client.instances.create({
      clientId: "com_456",
      name: "Production n8n",
      baseUrl: "https://n8n.acme.com",
      apiKey: "n8n_key_123",
    });
    expect(instance.name).toBe("Production n8n");
    const body = JSON.parse(mockFetch.mock.calls[0][1]?.body as string);
    expect(body.company_id).toBe("com_456");
    expect(body.base_url).toBe("https://n8n.acme.com");
  });

  it("sync()", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse({ message: "Sync job queued", sync_type: "all" }));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    const result = await client.instances.sync("n8n_123");
    expect(result.message).toBe("Sync job queued");
  });

  it("syncAll()", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse({
        message: "Sync jobs queued",
        instances_count: 3,
        sync_type: "all",
      }));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    const result = await client.instances.syncAll({ syncType: "workflows" });
    expect(result.instances_count).toBe(3);
  });

  it("delete()", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse({ message: "Deleted" }));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    await client.instances.delete("n8n_123");
  });
});
