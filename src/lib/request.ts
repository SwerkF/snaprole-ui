// apiRequest.ts - Universal fetch utility for your UI package

// Types and interfaces

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE" | "HEAD";

/** Shape of a successful response */
export interface ApiResponse<T = unknown> {
  data: T;
  status: number;
  headers: Headers;
  ok: true;
}

/** Shape of a failed response */
export interface ApiError {
  ok: false;
  status: number | null;        // null when the request never reached the server
  message: string;
  detail: unknown;              // raw server body, if any
  name: "ApiError" | "NetworkError" | "TimeoutError" | "AbortError" | "ParseError";
}

export type ApiResult<T = unknown> = ApiResponse<T> | ApiError;

export interface RequestOptions<TBody = unknown> {
  method?: HttpMethod;
  body?: TBody;
  headers?: Record<string, string>;
  /** Merge with (true) or replace (false) the client's default headers. Default: true */
  mergeHeaders?: boolean;
  /** Request timeout in milliseconds. Overrides client default. */
  timeout?: number;
  /** Pass your own AbortSignal to cancel the request externally. */
  signal?: AbortSignal;
  /** Override the base URL for this single request. */
  baseUrl?: string;
  /** Query parameters – appended to the URL automatically. */
  params?: Record<string, string | number | boolean | null | undefined>;
  /** Set to false to skip JSON parsing and return the raw Response. Default: true */
  parseJson?: boolean;
}

export interface ApiClientConfig {
  baseUrl?: string;
  defaultHeaders?: Record<string, string>;
  /** Default timeout in ms (0 = no timeout). Default: 30 000 */
  timeout?: number;
  /** Called before every request – useful for attaching auth tokens. */
  onRequest?: (url: string, init: RequestInit) => void | Promise<void>;
  /** Called on every error before it is returned to the caller. */
  onError?: (error: ApiError) => void;
  /** Called on every success before it is returned to the caller. */
  onSuccess?: <T>(response: ApiResponse<T>) => void;
}

// Helpers

function buildUrl(
  base: string,
  path: string,
  params?: Record<string, string | number | boolean | null | undefined>
): string {
  // Allow paths that are already absolute URLs (http/https)
  const url = new URL(path.startsWith("http") ? path : `${base.replace(/\/$/, "")}/${path.replace(/^\//, "")}`);

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        url.searchParams.set(key, String(value));
      }
    });
  }

  return url.toString();
}

function makeApiError(
  name: ApiError["name"],
  message: string,
  status: number | null = null,
  detail: unknown = null
): ApiError {
  return { ok: false, name, message, status, detail };
}

// Core request function

/**
 * Standalone `apiRequest` – use this when you don't need a shared client instance.
 *
 * @example
 * const result = await apiRequest<User[]>("/api/users", { method: "GET", params: { page: 1 } });
 * if (result.ok) console.log(result.data);
 * else console.error(result.message);
 */
export async function apiRequest<TResponse = unknown, TBody = unknown>(
  url: string,
  options: RequestOptions<TBody> & { baseUrl?: string } = {}
): Promise<ApiResult<TResponse>> {
  const {
    method = "GET",
    body,
    headers: extraHeaders = {},
    mergeHeaders = true,
    timeout = 30_000,
    signal: externalSignal,
    baseUrl = "",
    params,
    parseJson = true,
  } = options;

  // Build URL
  let fullUrl: string;
  try {
    fullUrl = buildUrl(baseUrl, url, params);
  } catch {
    return makeApiError("ApiError", `Invalid URL: "${url}"`, null);
  }

  // Headers
  const defaultHeaders: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };

  const resolvedHeaders: Record<string, string> = mergeHeaders
    ? { ...defaultHeaders, ...extraHeaders }
    : extraHeaders;

  // Abort / Timeout
  const controller = new AbortController();

  // Wire external signal → internal controller
  externalSignal?.addEventListener("abort", () => controller.abort(externalSignal.reason));

  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  if (timeout > 0) {
    timeoutId = setTimeout(() => controller.abort("timeout"), timeout);
  }

  // Build init
  const init: RequestInit = {
    method,
    headers: resolvedHeaders,
    signal: controller.signal,
    ...(body !== undefined && {
      body: body instanceof FormData || typeof body === "string"
        ? body
        : JSON.stringify(body),
    }),
  };

  // Fetch
  try {
    const response = await fetch(fullUrl, init);
    clearTimeout(timeoutId);

    // HTTP-level errors (4xx, 5xx)
    if (!response.ok) {
      let detail: unknown = null;
      try {
        const text = await response.text();
        detail = text ? JSON.parse(text) : null;
      } catch {
        /* ignore parse failures on error bodies */
      }

      return makeApiError(
        "ApiError",
        `HTTP ${response.status}: ${response.statusText}`,
        response.status,
        detail
      );
    }

    // Parse body
    let data: TResponse;

    if (!parseJson) {
      // Caller opted out – return the raw Response cast to TResponse
      data = response as unknown as TResponse;
    } else if (response.status === 204 || response.headers.get("content-length") === "0") {
      data = null as unknown as TResponse;
    } else {
      const text = await response.text();
      if (!text) {
        data = null as unknown as TResponse;
      } else {
        try {
          data = JSON.parse(text) as TResponse;
        } catch {
          return makeApiError(
            "ParseError",
            "Response body could not be parsed as JSON.",
            response.status,
            text
          );
        }
      }
    }

    return {
      ok: true,
      data,
      status: response.status,
      headers: response.headers,
    };

  } catch (err: unknown) {
    clearTimeout(timeoutId);

    if (err instanceof DOMException || (err instanceof Error && err.name === "AbortError")) {
      const isTimeout = (err as Error).message === "timeout" ||
        controller.signal.reason === "timeout";

      return isTimeout
        ? makeApiError("TimeoutError", `Request timed out after ${timeout}ms.`, null, err)
        : makeApiError("AbortError", "Request was aborted.", null, err);
    }

    return makeApiError(
      "NetworkError",
      err instanceof Error ? err.message : "An unknown network error occurred.",
      null,
      err
    );
  }
}

