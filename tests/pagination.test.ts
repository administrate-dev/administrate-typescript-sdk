import { describe, it, expect, vi } from "vitest";
import { Administrate } from "../src/index.js";
import { jsonResponse, paginatedResponse, TEST_API_KEY } from "./helpers.js";

const TS = "2025-01-01T00:00:00Z";

function clientData(id: string, name: string) {
  return { id, name, n8n_instances_count: 0, created_at: TS, updated_at: TS };
}

describe("Pagination", () => {
  it("auto-paginates across pages", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(jsonResponse(
        paginatedResponse([clientData("com_1", "A")], { page: 1, perPage: 1, total: 3 }),
      ))
      .mockResolvedValueOnce(jsonResponse(
        paginatedResponse([clientData("com_2", "B")], { page: 2, perPage: 1, total: 3 }),
      ))
      .mockResolvedValueOnce(jsonResponse(
        paginatedResponse([clientData("com_3", "C")], { page: 3, perPage: 1, total: 3 }),
      ));

    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    const results = [];
    for await (const item of client.clients.list({ perPage: 1 })) {
      results.push(item);
    }
    expect(results).toHaveLength(3);
    expect(results[0].name).toBe("A");
    expect(results[2].name).toBe("C");
  });

  it("returns first page only", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(jsonResponse(
        paginatedResponse([clientData("com_1", "A")], { page: 1, perPage: 1, total: 3 }),
      ));

    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    const page = await client.clients.list({ perPage: 1 }).firstPage();
    expect(page.length).toBe(1);
    expect(page.hasMore).toBe(true);
  });

  it("handles empty results", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(jsonResponse(
        paginatedResponse([], { page: 1, perPage: 25, total: 0 }),
      ));

    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    const results = [];
    for await (const item of client.clients.list()) {
      results.push(item);
    }
    expect(results).toHaveLength(0);
  });
});
