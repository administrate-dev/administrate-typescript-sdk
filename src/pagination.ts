import type { PaginationMeta } from "./models/pagination.js";
import type { Transport } from "./transport.js";

export class Page<T> {
  data: T[];
  meta: PaginationMeta;

  constructor(data: T[], meta: PaginationMeta) {
    this.data = data;
    this.meta = meta;
  }

  get hasMore(): boolean {
    return this.meta.has_more;
  }

  get length(): number {
    return this.data.length;
  }

  [Symbol.iterator](): Iterator<T> {
    return this.data[Symbol.iterator]();
  }
}

export class CursorIterator<T> {
  private _transport: Transport;
  private _path: string;
  private _params: Record<string, string | number>;
  private _startPage: number;

  constructor(options: {
    transport: Transport;
    path: string;
    params?: Record<string, string | number>;
  }) {
    this._transport = options.transport;
    this._path = options.path;
    this._params = options.params ? { ...options.params } : {};
    this._startPage = (this._params["page"] as number) ?? 1;
  }

  private async _fetchPage(pageNum: number): Promise<Page<T>> {
    const params = { ...this._params, page: pageNum };
    const response = await this._transport.request("GET", this._path, { params });
    const body = (await response.json()) as {
      data: T[];
      meta: PaginationMeta;
    };
    return new Page<T>(body.data, body.meta);
  }

  async firstPage(): Promise<Page<T>> {
    return this._fetchPage(this._startPage);
  }

  async *[Symbol.asyncIterator](): AsyncIterator<T> {
    let pageNum = this._startPage;
    while (true) {
      const page = await this._fetchPage(pageNum);
      yield* page.data;
      if (!page.hasMore) break;
      pageNum++;
    }
  }
}
