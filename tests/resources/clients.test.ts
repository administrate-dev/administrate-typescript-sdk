import { describe, it, expect, vi } from "vitest";
import { Administrate, NotFoundError } from "../../src/index.js";
import { jsonResponse, paginatedResponse, TEST_API_KEY } from "../helpers.js";

const CLIENT_DATA = {
  id: "com_123",
  name: "Acme Corp",
  code: "ACME",
  notes: "Test client",
  timezone: "US/Eastern",
  effective_timezone: "US/Eastern",
  contact_first_name: "Jane",
  contact_last_name: "Doe",
  contact_email: "jane@acme.com",
  contact_phone: null,
  n8n_instances_count: 2,
  metrics: null,
  created_at: "2025-01-01T00:00:00Z",
  updated_at: "2025-01-01T00:00:00Z",
};

describe("ClientsResource", () => {
  it("list()", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse(paginatedResponse([CLIENT_DATA])));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    const clients = [];
    for await (const c of client.clients.list()) clients.push(c);
    expect(clients).toHaveLength(1);
    expect(clients[0].name).toBe("Acme Corp");
    expect(clients[0].n8n_instances_count).toBe(2);
  });

  it("get() with metrics", async () => {
    const dataWithMetrics = {
      ...CLIENT_DATA,
      metrics: { executions_count: 150, success_rate: 0.95, failure_count: 8, time_saved_minutes: 320.5 },
    };
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse({ data: dataWithMetrics }));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    const c = await client.clients.get("com_123");
    expect(c.id).toBe("com_123");
    expect(c.metrics).not.toBeNull();
    expect(c.metrics!.executions_count).toBe(150);
    expect(c.metrics!.success_rate).toBe(0.95);
  });

  it("create()", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse({ data: CLIENT_DATA, message: "Created" }, 201));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    const c = await client.clients.create({ name: "Acme Corp", code: "ACME" });
    expect(c.name).toBe("Acme Corp");
    expect(c.code).toBe("ACME");
  });

  it("update()", async () => {
    const updated = { ...CLIENT_DATA, name: "Acme Inc" };
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse({ data: updated }));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    const c = await client.clients.update("com_123", { name: "Acme Inc" });
    expect(c.name).toBe("Acme Inc");
  });

  it("delete()", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse({ message: "Deleted" }));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    await client.clients.delete("com_123");
  });

  it("throws NotFoundError on 404", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse({ error: "Company not found" }, 404));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    await expect(client.clients.get("com_999")).rejects.toThrow(NotFoundError);
  });
});
