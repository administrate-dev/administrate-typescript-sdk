import { describe, it, expect, vi } from "vitest";
import { Administrate } from "../../src/index.js";
import { jsonResponse, TEST_API_KEY } from "../helpers.js";

const ACCOUNT_DATA = {
  id: "acc_123",
  name: "Test Account",
  slug: "test-account",
  billing_email: "billing@test.com",
  phone: null,
  timezone: "UTC",
  logo_url: null,
  plan: "pro",
  plan_name: "Pro",
  on_trial: false,
  trial_ends_at: null,
  usage: {},
  created_at: "2025-01-01T00:00:00Z",
  updated_at: "2025-01-01T00:00:00Z",
};

const ME_DATA = {
  token: { name: "My Token", permission: "read", expires_at: null },
  account: { id: "acc_123", name: "Test Account", plan: "pro" },
};

describe("AccountResource", () => {
  it("me()", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse(ME_DATA));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    const me = await client.account.me();
    expect(me.token.name).toBe("My Token");
    expect(me.account.id).toBe("acc_123");
  });

  it("get()", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse({ data: ACCOUNT_DATA }));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    const account = await client.account.get();
    expect(account.id).toBe("acc_123");
    expect(account.plan).toBe("pro");
    expect(account.on_trial).toBe(false);
  });

  it("update()", async () => {
    const updated = { ...ACCOUNT_DATA, name: "Updated Name" };
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse({ data: updated, message: "Account updated" }));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    const account = await client.account.update({ name: "Updated Name" });
    expect(account.name).toBe("Updated Name");
  });

  it("update() sends billing_email as snake_case", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse({ data: ACCOUNT_DATA }));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    await client.account.update({ billingEmail: "new@test.com" });
    const body = JSON.parse(mockFetch.mock.calls[0][1]?.body as string);
    expect(body.billing_email).toBe("new@test.com");
  });
});
