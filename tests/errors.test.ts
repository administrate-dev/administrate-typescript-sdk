import { describe, it, expect } from "vitest";
import {
  raiseForStatus,
  APIError,
  AuthenticationError,
  PermissionDeniedError,
  NotFoundError,
  ValidationError,
  RateLimitError,
  InternalServerError,
} from "../src/errors.js";
import { jsonResponse } from "./helpers.js";

describe("raiseForStatus", () => {
  it("does not throw on success", async () => {
    await raiseForStatus(jsonResponse({ ok: true }, 200));
  });

  it("throws AuthenticationError on 401", async () => {
    try {
      await raiseForStatus(jsonResponse({ error: "Invalid token" }, 401));
      expect.fail("should have thrown");
    } catch (e) {
      expect(e).toBeInstanceOf(AuthenticationError);
      expect((e as AuthenticationError).statusCode).toBe(401);
    }
  });

  it("throws PermissionDeniedError on 403", async () => {
    try {
      await raiseForStatus(jsonResponse({ error: "Forbidden" }, 403));
      expect.fail("should have thrown");
    } catch (e) {
      expect(e).toBeInstanceOf(PermissionDeniedError);
      expect((e as PermissionDeniedError).statusCode).toBe(403);
    }
  });

  it("throws NotFoundError on 404", async () => {
    try {
      await raiseForStatus(jsonResponse({ error: "Not found" }, 404));
      expect.fail("should have thrown");
    } catch (e) {
      expect(e).toBeInstanceOf(NotFoundError);
      expect((e as NotFoundError).statusCode).toBe(404);
      expect((e as NotFoundError).message).toBe("Not found");
    }
  });

  it("throws ValidationError on 422", async () => {
    try {
      await raiseForStatus(jsonResponse({ error: "Name is required" }, 422));
      expect.fail("should have thrown");
    } catch (e) {
      expect(e).toBeInstanceOf(ValidationError);
      expect((e as ValidationError).message).toBe("Name is required");
    }
  });

  it("throws RateLimitError on 429 with Retry-After", async () => {
    try {
      await raiseForStatus(jsonResponse({ error: "Rate limit exceeded" }, 429, { "Retry-After": "5" }));
      expect.fail("should have thrown");
    } catch (e) {
      expect(e).toBeInstanceOf(RateLimitError);
      expect((e as RateLimitError).retryAfter).toBe(5);
    }
  });

  it("throws RateLimitError on 429 without Retry-After", async () => {
    try {
      await raiseForStatus(jsonResponse({ error: "Rate limit" }, 429));
      expect.fail("should have thrown");
    } catch (e) {
      expect(e).toBeInstanceOf(RateLimitError);
      expect((e as RateLimitError).retryAfter).toBeNull();
    }
  });

  it("throws InternalServerError on 500", async () => {
    try {
      await raiseForStatus(jsonResponse({ error: "Internal error" }, 500));
      expect.fail("should have thrown");
    } catch (e) {
      expect(e).toBeInstanceOf(InternalServerError);
      expect((e as InternalServerError).statusCode).toBe(500);
    }
  });

  it("throws InternalServerError on 502", async () => {
    try {
      await raiseForStatus(jsonResponse({ error: "Bad gateway" }, 502));
      expect.fail("should have thrown");
    } catch (e) {
      expect(e).toBeInstanceOf(InternalServerError);
    }
  });

  it("throws APIError on unknown 4xx", async () => {
    try {
      await raiseForStatus(jsonResponse({ error: "Teapot" }, 418));
      expect.fail("should have thrown");
    } catch (e) {
      expect(e).toBeInstanceOf(APIError);
      expect((e as APIError).statusCode).toBe(418);
    }
  });

  it("handles non-JSON body", async () => {
    const resp = new Response("Internal Server Error", {
      status: 500,
      headers: { "Content-Type": "text/plain" },
    });
    try {
      await raiseForStatus(resp);
      expect.fail("should have thrown");
    } catch (e) {
      expect(e).toBeInstanceOf(InternalServerError);
    }
  });
});
