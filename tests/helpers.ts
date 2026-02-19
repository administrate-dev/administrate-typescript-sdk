export const TEST_API_KEY = "sk_live_test_key_12345";
export const BASE_URL = "https://administrate.dev/api/v1";

export function jsonResponse(body: unknown, status = 200, headers?: Record<string, string>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
  });
}

export function paginatedResponse(
  data: unknown[],
  options?: { page?: number; perPage?: number; total?: number },
): unknown {
  const page = options?.page ?? 1;
  const perPage = options?.perPage ?? 25;
  const total = options?.total ?? data.length;
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  return {
    data,
    meta: {
      page,
      per_page: perPage,
      total,
      total_pages: totalPages,
      has_more: page < totalPages,
    },
  };
}
