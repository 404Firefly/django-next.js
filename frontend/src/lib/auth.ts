"use client";

import { apiUrl, ApiError } from "@/lib/api";

export interface AuthTokens {
  access: string;
  refresh: string;
}

const TOKEN_STORAGE_KEY = "tk-aisyiyah-auth";

export class AuthenticationExpiredError extends Error {
  constructor() {
    super("Sesi berakhir. Silakan masuk kembali.");
    this.name = "AuthenticationExpiredError";
  }
}

export function saveTokens(tokens: AuthTokens): void {
  sessionStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(tokens));
}

export function clearTokens(): void {
  sessionStorage.removeItem(TOKEN_STORAGE_KEY);
}

export function readTokens(): AuthTokens | null {
  const stored = sessionStorage.getItem(TOKEN_STORAGE_KEY);
  if (!stored) return null;

  try {
    const tokens: unknown = JSON.parse(stored);
    if (
      typeof tokens === "object" &&
      tokens !== null &&
      "access" in tokens &&
      "refresh" in tokens &&
      typeof tokens.access === "string" &&
      typeof tokens.refresh === "string"
    ) {
      return { access: tokens.access, refresh: tokens.refresh };
    }
  } catch {
    clearTokens();
    return null;
  }

  clearTokens();
  return null;
}

async function refreshAccessToken(refresh: string): Promise<string> {
  const response = await fetch(apiUrl("api/auth/token/refresh/"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh }),
  });

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    clearTokens();
    throw new AuthenticationExpiredError();
  }

  if (
    !response.ok ||
    typeof payload !== "object" ||
    payload === null ||
    !("access" in payload) ||
    typeof payload.access !== "string"
  ) {
    clearTokens();
    throw new AuthenticationExpiredError();
  }

  const tokens = readTokens();
  if (!tokens) throw new AuthenticationExpiredError();
  saveTokens({
    access: payload.access,
    refresh:
      "refresh" in payload && typeof payload.refresh === "string"
        ? payload.refresh
        : tokens.refresh,
  });
  return payload.access;
}

async function requestWithAccess(
  input: string,
  init: RequestInit,
  access: string,
): Promise<Response> {
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${access}`);
  return fetch(input, { ...init, headers });
}

async function readJson(response: Response): Promise<unknown> {
  if (response.status === 204) return null;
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

export async function adminRequest<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const tokens = readTokens();
  if (!tokens) throw new AuthenticationExpiredError();

  let access = tokens.access;
  let response = await requestWithAccess(apiUrl(path), init, access);
  if (response.status === 401) {
    access = await refreshAccessToken(tokens.refresh);
    response = await requestWithAccess(apiUrl(path), init, access);
  }

  const payload = await readJson(response);
  if (response.status === 401) {
    clearTokens();
    throw new AuthenticationExpiredError();
  }
  if (!response.ok) {
    throw new ApiError(
      `Permintaan pengelolaan gagal (HTTP ${response.status}).`,
      response.status,
      payload,
    );
  }
  return payload as T;
}

export async function adminListAll<T>(path: string): Promise<T[]> {
  const origin = new URL(apiUrl(path));
  const items: T[] = [];
  const visited = new Set<string>();
  let nextUrl: string | null = origin.toString();

  while (nextUrl) {
    const url: URL = new URL(nextUrl);
    if (url.origin !== origin.origin || !url.pathname.startsWith(origin.pathname.replace(/\/[^/]*$/, ""))) {
      throw new Error("API mengembalikan tautan pagination di luar server API.");
    }
    if (visited.has(url.toString())) {
      throw new Error("Pagination API mengulang halaman yang sama.");
    }
    visited.add(url.toString());

    const page: {
      results: T[];
      next: string | null;
    } = await adminRequest(url.toString());
    items.push(...page.results);
    nextUrl = page.next;
  }

  return items;
}
