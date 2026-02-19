import { describe, it, expect } from "vitest";
import { Administrate, AdministrateError } from "../src/index.js";

describe("Administrate", () => {
  it("requires api_key", () => {
    expect(() => new Administrate({ apiKey: "" })).toThrow(AdministrateError);
    expect(() => new Administrate({ apiKey: "" })).toThrow("api_key is required");
  });

  it("validates api_key prefix", () => {
    expect(() => new Administrate({ apiKey: "bad_key_123" })).toThrow("must start with 'sk_live_'");
  });

  it("accepts valid api_key", () => {
    const client = new Administrate({ apiKey: "sk_live_test123" });
    expect(client).toBeDefined();
  });

  it("has all resource namespaces", () => {
    const client = new Administrate({ apiKey: "sk_live_test123" });
    expect(client.account).toBeDefined();
    expect(client.users).toBeDefined();
    expect(client.webhooks).toBeDefined();
    expect(client.apiTokens).toBeDefined();
    expect(client.clients).toBeDefined();
    expect(client.instances).toBeDefined();
    expect(client.workflows).toBeDefined();
    expect(client.executions).toBeDefined();
    expect(client.syncRuns).toBeDefined();
    expect(client.llmProviders).toBeDefined();
    expect(client.llmProjects).toBeDefined();
    expect(client.llmCosts).toBeDefined();
  });
});
