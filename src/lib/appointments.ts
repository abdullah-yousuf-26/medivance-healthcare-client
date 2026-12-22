import { authClient } from "./auth-client";

export type Appointment = {
  id: string;
  specialistId: string;
  specialistName: string;
  startsAt: string;
  endsAt: string;
  fee: number;
  mode: "Online" | "In person";
  status: "Pending" | "Confirmed" | "Completed" | "Cancelled";
};

export async function appointmentRequest<T>(path = "", init: RequestInit = {}): Promise<T> {
  const { data, error } = await authClient.token();

  if (error || !data?.token) {
    throw new Error("Log in again to manage appointments.");
  }

  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${data.token}`);
  if (init.body) headers.set("Content-Type", "application/json");

  const response = await fetch(`/api/appointments${path}`, {
    ...init,
    headers,
    credentials: "omit",
    cache: "no-store",
  });

  const body = (await response.json().catch(() => null)) as (T & { message?: string }) | null;

  if (!response.ok || !body) {
    throw new Error(body?.message || "The appointment service is temporarily unavailable.");
  }

  return body;
}
