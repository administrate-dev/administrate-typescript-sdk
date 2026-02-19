import { describe, it, expect, vi } from "vitest";
import { Administrate } from "../../src/index.js";
import { jsonResponse, paginatedResponse, TEST_API_KEY } from "../helpers.js";

const EXECUTION_DATA = {
  id: "exe_123",
  workflow_id: "wfl_456",
  workflow_name: "Invoice Processor",
  instance_id: "n8n_789",
  instance_name: "Prod n8n",
  client_id: "com_abc",
  client_name: "Acme Corp",
  external_execution_id: "99",
  status: "success",
  started_at: "2025-01-15T10:00:00Z",
  finished_at: "2025-01-15T10:00:05Z",
  duration_ms: 5000,
  duration_seconds: 5.0,
  error_category: null,
  error_message: null,
  error_payload: null,
  created_at: "2025-01-15T10:00:00Z",
};

describe("ExecutionsResource", () => {
  it("list()", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse(paginatedResponse([EXECUTION_DATA])));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    const executions = [];
    for await (const e of client.executions.list()) executions.push(e);
    expect(executions).toHaveLength(1);
    expect(executions[0].status).toBe("success");
  });

  it("list() with filters", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse(paginatedResponse([])));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    const results = [];
    for await (const e of client.executions.list({
      clientId: "com_abc",
      status: "error",
      errorsOnly: true,
    })) results.push(e);
    const [url] = mockFetch.mock.calls[0];
    const urlStr = String(url);
    expect(urlStr).toContain("client_id=com_abc");
    expect(urlStr).toContain("status=error");
    expect(urlStr).toContain("errors_only=true");
  });

  it("get() with error details", async () => {
    const dataWithError = {
      ...EXECUTION_DATA,
      status: "error",
      error_category: "timeout",
      error_message: "Execution timed out",
      error_payload: { node: "HTTP Request" },
    };
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse({ data: dataWithError }));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    const execution = await client.executions.get("exe_123");
    expect(execution.error_message).toBe("Execution timed out");
    expect((execution.error_payload as Record<string, string>).node).toBe("HTTP Request");
  });
});
