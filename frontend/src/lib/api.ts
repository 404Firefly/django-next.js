export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly payload: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

function apiBaseUrl(): string {
  const baseUrl =
    (typeof window === "undefined"
      ? process.env.API_INTERNAL_URL?.trim()
      : undefined) || process.env.NEXT_PUBLIC_API_URL?.trim();
  if (!baseUrl) {
    throw new Error("NEXT_PUBLIC_API_URL belum dikonfigurasi.");
  }
  return baseUrl.replace(/\/+$/, "");
}

export function apiUrl(path: string): string {
  const base = apiBaseUrl();
  if (/^https?:\/\//i.test(path)) {
    const target = new URL(path);
    if (target.origin !== new URL(base).origin) {
      throw new Error("URL API berada di luar origin yang dikonfigurasi.");
    }
    return target.toString();
  }
  return `${base}/${path.replace(/^\/+/, "")}`;
}

async function readResponse(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return null;

  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new ApiError(
      `API mengirim respons yang tidak dapat dibaca (HTTP ${response.status}).`,
      response.status,
      text,
    );
  }
}

export function messageFromError(error: unknown): string {
  if (error instanceof ApiError) {
    const body = error.payload;
    if (typeof body === "object" && body !== null && "detail" in body) {
      const detail = body.detail;
      if (typeof detail === "string") return detail;
    }
    return error.message;
  }
  return error instanceof Error ? error.message : "Terjadi kesalahan yang tidak diketahui.";
}

export function fieldError(error: unknown, field: string): string | undefined {
  if (!(error instanceof ApiError) || typeof error.payload !== "object" || error.payload === null) {
    return undefined;
  }
  const value = (error.payload as Record<string, unknown>)[field];
  if (typeof value === "string") return value;
  if (Array.isArray(value) && typeof value[0] === "string") return value[0];
  return undefined;
}

export function listItems<T>(data: T[] | { results: T[] }): T[] {
  return Array.isArray(data) ? data : data.results;
}

export async function apiGet<T>(path: string): Promise<T> {
  const response = await fetch(apiUrl(path), { cache: "no-store" });
  const payload = await readResponse(response);
  if (!response.ok) {
    throw new ApiError(
      messageFromError(new ApiError(`Permintaan API gagal (HTTP ${response.status}).`, response.status, payload)),
      response.status,
      payload,
    );
  }
  return payload as T;
}

export async function apiPost<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(apiUrl(path), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const payload = await readResponse(response);
  if (!response.ok) {
    throw new ApiError(
      `Permintaan API gagal (HTTP ${response.status}).`,
      response.status,
      payload,
    );
  }
  return payload as T;
}
