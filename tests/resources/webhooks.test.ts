import { describe, it, expect, vi } from "vitest";
import { Administrate } from "../../src/index.js";
import { jsonResponse, paginatedResponse, TEST_API_KEY } from "../helpers.js";

const WEBHOOK_DATA = {
  id: "whk_123",
  url: "https://example.com/hook",
  description: "Test webhook",
  events: ["user.created", "user.updated"],
  enabled: true,
  consecutive_failures: 0,
  last_triggered_at: null,
  secret: "whsec_test123",
  created_at: "2025-01-01T00:00:00Z",
  updated_at: "2025-01-01T00:00:00Z",
};

describe("WebhooksResource", () => {
  it("list()", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse(paginatedResponse([WEBHOOK_DATA])));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    const webhooks = [];
    for await (const w of client.webhooks.list()) webhooks.push(w);
    expect(webhooks).toHaveLength(1);
    expect(webhooks[0].url).toBe("https://example.com/hook");
  });

  it("get()", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse({ data: WEBHOOK_DATA }));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    const webhook = await client.webhooks.get("whk_123");
    expect(webhook.id).toBe("whk_123");
    expect(webhook.secret).toBe("whsec_test123");
  });

  it("create()", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse({ data: WEBHOOK_DATA, message: "Created" }, 201));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    const webhook = await client.webhooks.create({
      url: "https://example.com/hook",
      events: ["user.created", "user.updated"],
    });
    expect(webhook.url).toBe("https://example.com/hook");
    expect(webhook.events).toEqual(["user.created", "user.updated"]);
  });

  it("update()", async () => {
    const updated = { ...WEBHOOK_DATA, enabled: false };
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse({ data: updated }));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    const webhook = await client.webhooks.update("whk_123", { enabled: false });
    expect(webhook.enabled).toBe(false);
  });

  it("delete()", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse({ message: "Deleted" }));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    await client.webhooks.delete("whk_123");
  });

  it("regenerateSecret()", async () => {
    const updated = { ...WEBHOOK_DATA, secret: "whsec_new456" };
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse({ data: updated }));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    const webhook = await client.webhooks.regenerateSecret("whk_123");
    expect(webhook.secret).toBe("whsec_new456");
  });
});
