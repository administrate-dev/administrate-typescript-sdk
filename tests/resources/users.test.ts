import { describe, it, expect, vi } from "vitest";
import { Administrate } from "../../src/index.js";
import { jsonResponse, paginatedResponse, TEST_API_KEY } from "../helpers.js";

const USER_DATA = {
  id: "usr_abc123",
  email: "john@test.com",
  name: "John Doe",
  first_name: "John",
  last_name: "Doe",
  phone: null,
  timezone: "UTC",
  avatar_url: null,
  role: "admin",
  joined_at: "2025-01-01T00:00:00Z",
};

const INVITATION_DATA = {
  id: 1,
  email: "new@test.com",
  role: "member",
  expires_at: "2025-02-01T00:00:00Z",
  created_at: "2025-01-01T00:00:00Z",
};

describe("UsersResource", () => {
  it("list()", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse(paginatedResponse([USER_DATA])));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    const users = [];
    for await (const u of client.users.list()) users.push(u);
    expect(users).toHaveLength(1);
    expect(users[0].id).toBe("usr_abc123");
    expect(users[0].email).toBe("john@test.com");
  });

  it("get()", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse({ data: USER_DATA }));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    const user = await client.users.get("usr_abc123");
    expect(user.name).toBe("John Doe");
    expect(user.role).toBe("admin");
  });

  it("invite()", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse({ data: INVITATION_DATA, message: "Invitation sent" }, 201));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    const invitation = await client.users.invite({ email: "new@test.com", role: "member" });
    expect(invitation.email).toBe("new@test.com");
    expect(invitation.role).toBe("member");
  });

  it("update()", async () => {
    const updated = { ...USER_DATA, role: "member" };
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse({ data: updated }));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    const user = await client.users.update("usr_abc123", { role: "member" });
    expect(user.role).toBe("member");
  });

  it("delete()", async () => {
    const mockFetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValue(jsonResponse({ message: "User removed" }));
    const client = new Administrate({ apiKey: TEST_API_KEY, maxRetries: 0, fetch: mockFetch });
    await client.users.delete("usr_abc123");
  });
});
