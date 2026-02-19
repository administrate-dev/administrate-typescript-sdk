export class AdministrateError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AdministrateError";
  }
}

export class APIError extends AdministrateError {
  statusCode: number;
  body: unknown;

  constructor(message: string, statusCode: number, body: unknown) {
    super(message);
    this.name = "APIError";
    this.statusCode = statusCode;
    this.body = body;
  }
}

export class AuthenticationError extends APIError {
  constructor(message: string, body: unknown) {
    super(message, 401, body);
    this.name = "AuthenticationError";
  }
}

export class PermissionDeniedError extends APIError {
  constructor(message: string, body: unknown) {
    super(message, 403, body);
    this.name = "PermissionDeniedError";
  }
}

export class NotFoundError extends APIError {
  constructor(message: string, body: unknown) {
    super(message, 404, body);
    this.name = "NotFoundError";
  }
}

export class ValidationError extends APIError {
  constructor(message: string, body: unknown) {
    super(message, 422, body);
    this.name = "ValidationError";
  }
}

export class RateLimitError extends APIError {
  retryAfter: number | null;

  constructor(message: string, body: unknown, retryAfter: number | null = null) {
    super(message, 429, body);
    this.name = "RateLimitError";
    this.retryAfter = retryAfter;
  }
}

export class InternalServerError extends APIError {
  constructor(message: string, statusCode: number, body: unknown) {
    super(message, statusCode, body);
    this.name = "InternalServerError";
  }
}

export class ConnectionError extends AdministrateError {
  constructor(message: string) {
    super(message);
    this.name = "ConnectionError";
  }
}

export class TimeoutError extends AdministrateError {
  constructor(message: string) {
    super(message);
    this.name = "TimeoutError";
  }
}

export async function raiseForStatus(response: Response): Promise<void> {
  if (response.ok) return;

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    body = await response.text().catch(() => "");
  }

  const message =
    typeof body === "object" && body !== null && "error" in body
      ? String((body as Record<string, unknown>).error)
      : String(body);

  const status = response.status;

  switch (status) {
    case 401:
      throw new AuthenticationError(message, body);
    case 403:
      throw new PermissionDeniedError(message, body);
    case 404:
      throw new NotFoundError(message, body);
    case 422:
      throw new ValidationError(message, body);
    case 429: {
      const retryAfterRaw = response.headers.get("Retry-After");
      const retryAfter = retryAfterRaw ? parseFloat(retryAfterRaw) : null;
      throw new RateLimitError(message, body, retryAfter);
    }
  }

  if (status >= 500) {
    throw new InternalServerError(message, status, body);
  }

  throw new APIError(message, status, body);
}
