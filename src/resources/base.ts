import type { Transport } from "../transport.js";

export class BaseResource {
  protected _transport: Transport;

  constructor(transport: Transport) {
    this._transport = transport;
  }

  protected _get(path: string, params?: Record<string, string | number>): Promise<Response> {
    return this._transport.request("GET", path, { params });
  }

  protected _post(
    path: string,
    options?: { json?: Record<string, unknown>; params?: Record<string, string | number> },
  ): Promise<Response> {
    return this._transport.request("POST", path, options);
  }

  protected _patch(path: string, json?: Record<string, unknown>): Promise<Response> {
    return this._transport.request("PATCH", path, { json });
  }

  protected _delete(path: string): Promise<Response> {
    return this._transport.request("DELETE", path);
  }
}
