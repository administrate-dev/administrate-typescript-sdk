import { describe, it, expect, vi } from "vitest";
import { Transport } from "../src/transport.js";
import { InternalServerError, TimeoutError } from "../src/errors.js";
import { jsonResponse } from "./helpers.js";

const API_KEY = "sk_live_test123";

function createTransport(
  mockFetch: typeof globalThis.fetch,
  maxRetries = 0,
): Transport {
  return new Transport({ apiKey: API_KEY, maxRetries, fetch: mockFetch });
}

describe("Transport", () => {
  it("retries on 429 with Retry-After", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(jsonResponse({ error: "rate limit" }, 429, { "Retry-After": "0" }))
      .mockResolvedValueOnce(jsonResponse({ ok: true }, 200));

    const transport = createTransport(mockFetch, 1);
    const resp = await transport.request("GET", "test");
    expect(resp.status).toBe(200);
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });

  it("retries on 500", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(jsonResponse({ error: "server error" }, 500))
      .mockResolvedValueOnce(jsonResponse({ ok: true }, 200));

    const transport = createTransport(mockFetch, 1);
    const resp = await transport.request("GET", "test");
    expect(resp.status).toBe(200);
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });

  it("does not retry when maxRetries is 0", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse({ error: "server error" }, 500));

    const transport = createTransport(mockFetch, 0);
    await expect(transport.request("GET", "test")).rejects.toThrow(InternalServerError);
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it("throws TimeoutError on timeout", async () => {
    const timeoutError = new DOMException("The operation was aborted", "TimeoutError");
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockRejectedValue(timeoutError);

    const transport = createTransport(mockFetch, 0);
    await expect(transport.request("GET", "test")).rejects.toThrow(TimeoutError);
  });

  it("sets Authorization header", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse({}, 200));

    const transport = createTransport(mockFetch, 0);
    await transport.request("GET", "test");

    const [, init] = mockFetch.mock.calls[0];
    const headers = init?.headers as Record<string, string>;
    expect(headers.Authorization).toBe(`Bearer ${API_KEY}`);
  });

  it("sets User-Agent header", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse({}, 200));

    const transport = createTransport(mockFetch, 0);
    await transport.request("GET", "test");

    const [, init] = mockFetch.mock.calls[0];
    const headers = init?.headers as Record<string, string>;
    expect(headers["User-Agent"]).toContain("administrate-typescript/");
  });

  it("sends query params", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse({}, 200));

    const transport = createTransport(mockFetch, 0);
    await transport.request("GET", "test", { params: { page: 1, per_page: 10 } });

    const [url] = mockFetch.mock.calls[0];
    expect(String(url)).toContain("page=1");
    expect(String(url)).toContain("per_page=10");
  });

  it("sends JSON body", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse({}, 200));

    const transport = createTransport(mockFetch, 0);
    await transport.request("POST", "test", { json: { name: "test" } });

    const [, init] = mockFetch.mock.calls[0];
    expect(init?.body).toBe(JSON.stringify({ name: "test" }));
  });
});
