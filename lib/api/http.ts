import { ServiceError } from "./errors";

export const failure = (code = "SERVICE_UNAVAILABLE", status?: number) =>
  new ServiceError({ code, status, message: "Unable to complete this request." });

export function endpoint(value: string) {
  const url = new URL(value);
  if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash)
    throw new Error("Service URLs must be HTTPS without embedded credentials, query or fragment.");
  return url;
}

export function segment(value: string) {
  if (!value || /[/\\?#%\s]/.test(value) || value === "." || value === "..") throw failure("VALIDATION");
  return encodeURIComponent(value);
}

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  query?: object;
  body?: unknown;
  signal?: AbortSignal;
  empty?: boolean;
}

export function transport(base: string, send: typeof fetch = fetch) {
  const root = endpoint(base).href.replace(/\/$/, "");
  return async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const url = new URL(root + path);
    for (const [name,value] of Object.entries(options.query ?? {})) {
      if (value !== undefined) url.searchParams.set(name, String(value));
    }
    const controller = new AbortController();
    const cancel = () => controller.abort();
    if (options.signal?.aborted) throw new DOMException("Cancelled","AbortError");
    options.signal?.addEventListener("abort", cancel, {once:true});
    const timeout = setTimeout(cancel, 20_000);
    try {
      const response = await send(url, {
        method:options.method ?? "GET", credentials:"include", redirect:"error",
        cache:"no-store", referrerPolicy:"no-referrer", signal:controller.signal,
        headers:{Accept:"application/json", ...(options.method && {"Content-Type":"application/json","X-Requested-With":"FlurziCinema"})},
        body:options.body === undefined ? undefined : JSON.stringify(options.body),
      });
      if (!response.ok) {
        const data = await response.json().catch(()=>null);
        const fallback: Record<number,string> = {401:"UNAUTHENTICATED",403:"ACCESS_DENIED",404:"NOT_FOUND",409:"CONFLICT",422:"VALIDATION",429:"RATE_LIMITED"};
        const code = typeof data?.code === "string" && /^[A-Z_]{2,64}$/.test(data.code) ? data.code : fallback[response.status];
        throw failure(code,response.status);
      }
      if (response.status === 202) throw failure(path === "/auth/register" ? "EMAIL_VERIFICATION_REQUIRED" : "PENDING");
      if (response.status === 204 && options.empty) return undefined as T;
      if (!response.headers.get("content-type")?.includes("application/json")) throw failure();
      const result = await response.json();
      if (controller.signal.aborted) throw failure("TIMEOUT");
      return result;
    } catch (error) {
      if (options.signal?.aborted) throw new DOMException("Cancelled","AbortError");
      if (controller.signal.aborted) throw failure("TIMEOUT");
      throw error instanceof ServiceError ? error : failure();
    } finally {
      clearTimeout(timeout);
      options.signal?.removeEventListener("abort", cancel);
    }
  };
}
