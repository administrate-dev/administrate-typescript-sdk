import { describe, it, expect, vi } from "vitest";
import { Administrate } from "../../src/index.js";
import { jsonResponse, paginatedResponse, TEST_API_KEY } from "../helpers.js";

const PROJECT_DATA = {
  id: "prj_123",
  external_id: "proj_ext_456",
  name: "Customer Portal",
  client_id: "com_789",
  client_name: "Acme Corp",
  total_cost_cents: 1500,
  total_tokens: 500000,
  created_at: "2025-01-01T00:00:00Z",
  updated_at: "2025-01-01T00:00:00Z",
};

describe("LlmProjectsResource", () => {
  it("list()", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse(paginatedResponse([PROJECT_DATA])));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    const projects = [];
    for await (const p of client.llmProjects.list("llm_123")) projects.push(p);
    expect(projects).toHaveLength(1);
    expect(projects[0].name).toBe("Customer Portal");
    expect(projects[0].total_cost_cents).toBe(1500);
    const [url] = mockFetch.mock.calls[0];
    expect(String(url)).toContain("llm_providers/llm_123/llm_projects");
  });

  it("update()", async () => {
    const updated = { ...PROJECT_DATA, client_id: "com_new" };
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse({ data: updated }));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    const project = await client.llmProjects.update("llm_123", "prj_123", { clientId: "com_new" });
    expect(project.client_id).toBe("com_new");
    const [url] = mockFetch.mock.calls[0];
    expect(String(url)).toContain("llm_providers/llm_123/llm_projects/prj_123");
  });
});
