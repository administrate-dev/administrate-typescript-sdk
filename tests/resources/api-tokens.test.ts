import { describe, it, expect, vi } from "vitest";
import { Administrate } from "../../src/index.js";
import { jsonResponse, paginatedResponse, TEST_API_KEY } from "../helpers.js";

const TOKEN_DATA = {
  id: "tok_123",
  name: "Production Token",
  permission: "read",
  permission_label: "Read Only",
  token_hint: "sk_live_...xyz",
  ip_allowlist: [],
  last_used_at: "2025-01-15T00:00:00Z",
  expires_at: null,
  revoked: false,
  active: true,
  created_by: { id: "usr_abc", name: "John" },
  token: null,
  created_at: "2025-01-01T00:00:00Z",
  updated_at: "2025-01-01T00:00:00Z",
};

describe("ApiTokensResource", () => {
  it("list()", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse(paginatedResponse([TOKEN_DATA])));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    const tokens = [];
    for await (const t of client.apiTokens.list()) tokens.push(t);
    expect(tokens).toHaveLength(1);
    expect(tokens[0].name).toBe("Production Token");
  });

  it("get()", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse({ data: TOKEN_DATA }));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    const token = await client.apiTokens.get("tok_123");
    expect(token.id).toBe("tok_123");
    expect(token.active).toBe(true);
    expect(token.created_by.name).toBe("John");
  });

  it("create()", async () => {
    const dataWithToken = { ...TOKEN_DATA, token: "sk_live_newtoken123" };
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse({ data: dataWithToken, message: "Created" }, 201));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    const token = await client.apiTokens.create({ name: "Production Token", permission: "read" });
    expect(token.token).toBe("sk_live_newtoken123");
  });

  it("update()", async () => {
    const updated = { ...TOKEN_DATA, name: "Renamed Token" };
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse({ data: updated }));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    const token = await client.apiTokens.update("tok_123", { name: "Renamed Token" });
    expect(token.name).toBe("Renamed Token");
  });

  it("delete()", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse({ message: "Revoked" }));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    await client.apiTokens.delete("tok_123");
    const [url] = mockFetch.mock.calls[0];
    expect(String(url)).toContain("api_tokens/tok_123");
  });
});
