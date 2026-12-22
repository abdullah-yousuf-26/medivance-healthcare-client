import { authenticatedRequest } from "./authenticated-api";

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

export function appointmentRequest<T>(path = "", init: RequestInit = {}): Promise<T> {
  return authenticatedRequest<T>(`/api/appointments${path}`, init);
}
