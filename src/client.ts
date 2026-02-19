import { DEFAULT_BASE_URL, DEFAULT_MAX_RETRIES, DEFAULT_TIMEOUT } from "./constants.js";
import { AdministrateError } from "./errors.js";
import { AccountResource } from "./resources/account.js";
import { ApiTokensResource } from "./resources/api-tokens.js";
import { ClientsResource } from "./resources/clients.js";
import { ExecutionsResource } from "./resources/executions.js";
import { InstancesResource } from "./resources/instances.js";
import { LlmCostsResource } from "./resources/llm-costs.js";
import { LlmProjectsResource } from "./resources/llm-projects.js";
import { LlmProvidersResource } from "./resources/llm-providers.js";
import { SyncRunsResource } from "./resources/sync-runs.js";
import { UsersResource } from "./resources/users.js";
import { WebhooksResource } from "./resources/webhooks.js";
import { WorkflowsResource } from "./resources/workflows.js";
import { Transport } from "./transport.js";

export interface AdministrateOptions {
  apiKey: string;
  baseUrl?: string;
  timeout?: number;
  maxRetries?: number;
  fetch?: typeof globalThis.fetch;
}

export class Administrate {
  readonly account: AccountResource;
  readonly users: UsersResource;
  readonly webhooks: WebhooksResource;
  readonly apiTokens: ApiTokensResource;
  readonly clients: ClientsResource;
  readonly instances: InstancesResource;
  readonly workflows: WorkflowsResource;
  readonly executions: ExecutionsResource;
  readonly syncRuns: SyncRunsResource;
  readonly llmProviders: LlmProvidersResource;
  readonly llmProjects: LlmProjectsResource;
  readonly llmCosts: LlmCostsResource;

  constructor(options: AdministrateOptions) {
    if (!options.apiKey) {
      throw new AdministrateError("api_key is required");
    }
    if (!options.apiKey.startsWith("sk_live_")) {
      throw new AdministrateError("api_key must start with 'sk_live_'");
    }

    const transport = new Transport({
      apiKey: options.apiKey,
      baseUrl: options.baseUrl ?? DEFAULT_BASE_URL,
      timeout: options.timeout ?? DEFAULT_TIMEOUT,
      maxRetries: options.maxRetries ?? DEFAULT_MAX_RETRIES,
      fetch: options.fetch,
    });

    this.account = new AccountResource(transport);
    this.users = new UsersResource(transport);
    this.webhooks = new WebhooksResource(transport);
    this.apiTokens = new ApiTokensResource(transport);
    this.clients = new ClientsResource(transport);
    this.instances = new InstancesResource(transport);
    this.workflows = new WorkflowsResource(transport);
    this.executions = new ExecutionsResource(transport);
    this.syncRuns = new SyncRunsResource(transport);
    this.llmProviders = new LlmProvidersResource(transport);
    this.llmProjects = new LlmProjectsResource(transport);
    this.llmCosts = new LlmCostsResource(transport);
  }
}
