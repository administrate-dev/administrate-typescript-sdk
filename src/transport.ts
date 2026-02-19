import {
  API_VERSION,
  DEFAULT_BASE_URL,
  DEFAULT_MAX_RETRIES,
  DEFAULT_TIMEOUT,
  SDK_VERSION,
} from "./constants.js";
import {
  ConnectionError,
  TimeoutError,
  raiseForStatus,
} from "./errors.js";

export interface TransportOptions {
  apiKey: string;
  baseUrl?: string;
  timeout?: number;
  maxRetries?: number;
  fetch?: typeof globalThis.fetch;
}

export class Transport {
  private _apiKey: string;
  private _baseUrl: string;
  private _timeout: number;
  private _maxRetries: number;
  private _fetch: typeof globalThis.fetch;

  constructor(options: TransportOptions) {
    this._apiKey = options.apiKey;
    this._baseUrl = `${(options.baseUrl ?? DEFAULT_BASE_URL).replace(/\/+$/, "")}/api/${API_VERSION}`;
    this._timeout = options.timeout ?? DEFAULT_TIMEOUT;
    this._maxRetries = options.maxRetries ?? DEFAULT_MAX_RETRIES;
    this._fetch = options.fetch ?? globalThis.fetch;
  }

  private _defaultHeaders(): Record<string, string> {
    return {
      Authorization: `Bearer ${this._apiKey}`,
      "User-Agent": `administrate-typescript/${SDK_VERSION}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    };
  }

  private static _backoffDelay(attempt: number): number {
    return 500 * 2 ** attempt;
  }

  async request(
    method: string,
    path: string,
    options?: {
      params?: Record<string, string | number>;
      json?: Record<string, unknown>;
    },
  ): Promise<Response> {
    let url = `${this._baseUrl}/${path.replace(/^\/+/, "")}`;

    if (options?.params) {
      const searchParams = new URLSearchParams();
      for (const [key, value] of Object.entries(options.params)) {
        searchParams.set(key, String(value));
      }
      url += `?${searchParams.toString()}`;
    }

    let lastError: Error | undefined;

    for (let attempt = 0; attempt <= this._maxRetries; attempt++) {
      let response: Response;
      try {
        response = await this._fetch(url, {
          method,
          headers: this._defaultHeaders(),
          body: options?.json ? JSON.stringify(options.json) : undefined,
          signal: AbortSignal.timeout(this._timeout),
        });
      } catch (err) {
        lastError = err as Error;
        if (lastError.name === "TimeoutError" || lastError.name === "AbortError") {
          if (attempt < this._maxRetries) {
            await sleep(Transport._backoffDelay(attempt));
            continue;
          }
          throw new TimeoutError(`Request timed out: ${lastError.message}`);
        }
        if (attempt < this._maxRetries) {
          await sleep(Transport._backoffDelay(attempt));
          continue;
        }
        throw new ConnectionError(`Connection failed: ${lastError.message}`);
      }

      if (response.status === 429 && attempt < this._maxRetries) {
        const retryAfter = response.headers.get("Retry-After");
        const delay = retryAfter
          ? parseFloat(retryAfter) * 1000
          : Transport._backoffDelay(attempt);
        await sleep(delay);
        continue;
      }

      if (response.status >= 500 && attempt < this._maxRetries) {
        await sleep(Transport._backoffDelay(attempt));
        continue;
      }

      await raiseForStatus(response);
      return response;
    }

    if (lastError) {
      throw new TimeoutError(
        `Request failed after ${this._maxRetries} retries`,
      );
    }

    // Should not reach here
    throw new ConnectionError("Request failed unexpectedly");
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
