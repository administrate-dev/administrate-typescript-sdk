import { describe, it, expect, vi } from "vitest";
import { Administrate } from "../../src/index.js";
import { jsonResponse, paginatedResponse, TEST_API_KEY } from "../helpers.js";

const PROVIDER_DATA = {
  id: "llm_123",
  name: "OpenAI Production",
  provider_type: "openai",
  organization_id: "org-abc",
  projects_count: 3,
  sync_status: "synced",
  last_synced_at: "2025-01-15T00:00:00Z",
  last_sync_error: null,
  metrics: null,
  created_at: "2025-01-01T00:00:00Z",
  updated_at: "2025-01-01T00:00:00Z",
};

describe("LlmProvidersResource", () => {
  it("list()", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse(paginatedResponse([PROVIDER_DATA])));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    const providers = [];
    for await (const p of client.llmProviders.list()) providers.push(p);
    expect(providers).toHaveLength(1);
    expect(providers[0].name).toBe("OpenAI Production");
  });

  it("get() with metrics", async () => {
    const dataWithMetrics = {
      ...PROVIDER_DATA,
      metrics: { total_cost_cents: 5000, total_tokens: 1000000, total_requests: 500 },
    };
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse({ data: dataWithMetrics }));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    const provider = await client.llmProviders.get("llm_123");
    expect(provider.metrics).not.toBeNull();
    expect(provider.metrics!.total_cost_cents).toBe(5000);
  });

  it("create()", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse({ data: PROVIDER_DATA, message: "Created" }, 201));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    const provider = await client.llmProviders.create({
      name: "OpenAI Production",
      providerType: "openai",
      apiKey: "sk-test123",
      organizationId: "org-abc",
    });
    expect(provider.provider_type).toBe("openai");
    const body = JSON.parse(mockFetch.mock.calls[0][1]?.body as string);
    expect(body.provider_type).toBe("openai");
    expect(body.api_key).toBe("sk-test123");
  });

  it("sync()", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse({ message: "Sync started" }));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    const result = await client.llmProviders.sync("llm_123");
    expect(result.message).toBe("Sync started");
  });

  it("delete()", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse({ message: "Deleted" }));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    await client.llmProviders.delete("llm_123");
  });
});
