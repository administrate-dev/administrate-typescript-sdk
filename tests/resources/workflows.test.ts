import { describe, it, expect, vi } from "vitest";
import { Administrate } from "../../src/index.js";
import { jsonResponse, paginatedResponse, TEST_API_KEY } from "../helpers.js";

const WORKFLOW_DATA = {
  id: "wfl_123",
  instance_id: "n8n_456",
  instance_name: "Prod n8n",
  company_id: "com_789",
  company_name: "Acme Corp",
  external_workflow_id: "42",
  name: "Invoice Processor",
  is_active: true,
  minutes_saved_per_success: 5.0,
  minutes_saved_per_failure: 2.0,
  metrics: null,
  created_at: "2025-01-01T00:00:00Z",
  updated_at: "2025-01-01T00:00:00Z",
};

describe("WorkflowsResource", () => {
  it("list()", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse(paginatedResponse([WORKFLOW_DATA])));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    const workflows = [];
    for await (const w of client.workflows.list()) workflows.push(w);
    expect(workflows).toHaveLength(1);
    expect(workflows[0].name).toBe("Invoice Processor");
  });

  it("list() translates clientId to company_id", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse(paginatedResponse([WORKFLOW_DATA])));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    for await (const _ of client.workflows.list({ clientId: "com_789" })) { /* drain */ }
    const [url] = mockFetch.mock.calls[0];
    expect(String(url)).toContain("company_id=com_789");
  });

  it("list() with active filter", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse(paginatedResponse([WORKFLOW_DATA])));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    for await (const _ of client.workflows.list({ active: true })) { /* drain */ }
    const [url] = mockFetch.mock.calls[0];
    expect(String(url)).toContain("active=true");
  });

  it("get() with metrics", async () => {
    const dataWithMetrics = {
      ...WORKFLOW_DATA,
      metrics: {
        executions_count: 200,
        success_count: 190,
        failure_count: 10,
        success_rate: 0.95,
        time_saved_minutes: 950.0,
      },
    };
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse({ data: dataWithMetrics }));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    const workflow = await client.workflows.get("wfl_123");
    expect(workflow.id).toBe("wfl_123");
    expect(workflow.metrics).not.toBeNull();
    expect(workflow.metrics!.success_rate).toBe(0.95);
  });

  it("update()", async () => {
    const updated = { ...WORKFLOW_DATA, minutes_saved_per_success: 10.0 };
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse({ data: updated }));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    const workflow = await client.workflows.update("wfl_123", { minutesSavedPerSuccess: 10.0 });
    expect(workflow.minutes_saved_per_success).toBe(10.0);
    const body = JSON.parse(mockFetch.mock.calls[0][1]?.body as string);
    expect(body.minutes_saved_per_success).toBe(10.0);
  });
});
