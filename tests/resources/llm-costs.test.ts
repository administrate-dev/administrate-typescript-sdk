import { describe, it, expect, vi } from "vitest";
import { Administrate } from "../../src/index.js";
import { jsonResponse, TEST_API_KEY } from "../helpers.js";

const SUMMARY_RESPONSE = {
  data: {
    summary: {
      total_cost_cents: 10000,
      total_tokens: 5000000,
      total_input_tokens: 3000000,
      total_output_tokens: 2000000,
      total_requests: 2500,
      providers_count: 2,
    },
    providers: [
      { id: "llm_1", name: "OpenAI", provider_type: "openai", cost_cents: 7000, tokens: 3500000, requests: 1500 },
    ],
    models: [
      { model: "gpt-4", cost_cents: 5000, tokens: 2000000, requests: 1000 },
    ],
    daily: [
      { date: "2025-01-15", cost_cents: 1500, tokens: 700000 },
    ],
  },
  meta: {
    start_date: "2025-01-08T00:00:00Z",
    end_date: "2025-01-15T00:00:00Z",
  },
};

const BY_CLIENT_RESPONSE = {
  data: [
    { id: "com_123", name: "Acme Corp", cost_cents: 5000, tokens: 2500000 },
    { id: "com_456", name: "Beta Inc", cost_cents: 3000, tokens: 1500000 },
  ],
  meta: { start_date: "2025-01-08T00:00:00Z", end_date: "2025-01-15T00:00:00Z" },
};

const BY_PROVIDER_RESPONSE = {
  data: [
    { id: "llm_1", name: "OpenAI", provider_type: "openai", cost_cents: 7000, tokens: 3500000, requests: 1500 },
  ],
  meta: { start_date: "2025-01-08T00:00:00Z", end_date: "2025-01-15T00:00:00Z" },
};

describe("LlmCostsResource", () => {
  it("summary()", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse(SUMMARY_RESPONSE));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    const result = await client.llmCosts.summary();
    expect(result.data.summary.total_cost_cents).toBe(10000);
    expect(result.data.providers).toHaveLength(1);
    expect(result.data.models).toHaveLength(1);
    expect(result.data.daily).toHaveLength(1);
    expect(result.meta.start_date).toBe("2025-01-08T00:00:00Z");
  });

  it("summary() with date range", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse(SUMMARY_RESPONSE));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    await client.llmCosts.summary({ startDate: "2025-01-01", endDate: "2025-01-31" });
    const [url] = mockFetch.mock.calls[0];
    const urlStr = String(url);
    expect(urlStr).toContain("start_date=2025-01-01");
    expect(urlStr).toContain("end_date=2025-01-31");
  });

  it("byClient()", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse(BY_CLIENT_RESPONSE));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    const result = await client.llmCosts.byClient();
    expect(result.data).toHaveLength(2);
    expect(result.data[0].name).toBe("Acme Corp");
    expect(result.data[0].cost_cents).toBe(5000);
  });

  it("byProvider()", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse(BY_PROVIDER_RESPONSE));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    const result = await client.llmCosts.byProvider();
    expect(result.data).toHaveLength(1);
    expect(result.data[0].provider_type).toBe("openai");
  });
});
