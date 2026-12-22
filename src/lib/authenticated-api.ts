import { authClient } from "./auth-client";

export async function authenticatedRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const { data, error } = await authClient.token();

  if (error || !data?.token) {
    throw new Error("Log in again to continue.");
  }

  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${data.token}`);
  if (init.body) headers.set("Content-Type", "application/json");

  const response = await fetch(path, {
    ...init,
    headers,
    credentials: "omit",
    cache: "no-store",
  });

  const body = (await response.json().catch(() => null)) as (T & { message?: string }) | null;

  if (!response.ok || !body) {
    throw new Error(body?.message || "The service is temporarily unavailable.");
  }

  return body;
}
