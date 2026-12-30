const BASE_URL = process.env.NEXT_PUBLIC_USE_API_PROXY
  ? "/api/v1"
  : (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1");

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public errors: unknown[] = [],
  ) {
    super(message);
    this.name = "ApiError";
  }

  /** Field-level messages from zod issues, keyed by dotted path. */
  get fieldErrors(): Record<string, string> {
    const out: Record<string, string> = {};
    for (const e of this.errors) {
      const issue = e as { path?: (string | number)[]; message?: string };
      if (issue?.path?.length && issue.message) out[issue.path.join(".")] ??= issue.message;
    }
    return out;
  }
}

type Query = Record<string, string | number | boolean | undefined | null>;

export interface RequestOptions {
  workspaceId?: string;
  query?: Query;
  body?: unknown;
  signal?: AbortSignal;
}

const buildUrl = (path: string, query?: Query) => {
  // The origin is only used when BASE_URL is relative (proxy mode).
  const url = new URL(BASE_URL + path, typeof window === "undefined" ? undefined : window.location.origin);
  if (query) {
    for (const [k, v] of Object.entries(query)) {
      if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, String(v));
    }
  }
  return url.toString();
};

// One refresh at a time: concurrent 401s wait on the same promise.
let refreshing: Promise<boolean> | null = null;
function refreshSession(): Promise<boolean> {
  refreshing ??= fetch(buildUrl("/auth/refresh"), { method: "POST", credentials: "include" })
    .then((r) => r.ok)
    .catch(() => false)
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

async function send(method: string, path: string, opts: RequestOptions) {
  const headers: Record<string, string> = {};
  if (opts.body !== undefined) headers["Content-Type"] = "application/json";
  if (opts.workspaceId) headers["X-Workspace-Id"] = opts.workspaceId;
  return fetch(buildUrl(path, opts.query), {
    method,
    headers,
    credentials: "include",
    signal: opts.signal,
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
  });
}

// Auth endpoints must not trigger a refresh loop.
const NO_REFRESH = ["/auth/login", "/auth/register", "/auth/refresh", "/auth/logout", "/auth/forgot-password", "/auth/reset-password", "/auth/verify-email"];

export async function request<T>(method: string, path: string, opts: RequestOptions = {}): Promise<T> {
  let res: Response;
  try {
    res = await send(method, path, opts);
    if (res.status === 401 && !NO_REFRESH.includes(path) && (await refreshSession())) {
      res = await send(method, path, opts);
    }
  } catch (err) {
    if ((err as Error).name === "AbortError") throw err;
    throw new ApiError(0, "Cannot reach the server. Check your connection and try again.");
  }

  let json: { success?: boolean; message?: string; data?: T; errors?: unknown[] } | null = null;
  try {
    json = await res.json();
  } catch {
    /* non-JSON body */
  }
  if (!res.ok || json?.success === false) {
    const message =
      res.status === 429
        ? json?.message || "Too many requests. Please wait a moment and try again."
        : json?.message || `Request failed (${res.status})`;
    throw new ApiError(res.status, message, json?.errors ?? []);
  }
  return (json?.data ?? ({} as T)) as T;
}

export const api = {
  get: <T>(path: string, opts?: RequestOptions) => request<T>("GET", path, opts),
  post: <T>(path: string, body?: unknown, opts?: RequestOptions) => request<T>("POST", path, { ...opts, body: body ?? {} }),
  patch: <T>(path: string, body: unknown, opts?: RequestOptions) => request<T>("PATCH", path, { ...opts, body }),
  delete: <T>(path: string, opts?: RequestOptions) => request<T>("DELETE", path, opts),
};
