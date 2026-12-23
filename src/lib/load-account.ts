import { headers } from "next/headers";
import { redirect } from "next/navigation";

type Account = { name: string; email: string; role: string };

export async function loadAccount() {
  const cookie = (await headers()).get("cookie");
  if (!cookie) redirect("/login");

  const apiUrl = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/+$/, "");
  const response = await fetch(`${apiUrl}/api/account`, {
    headers: { cookie },
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
  }).catch(() => null);

  if (response?.status === 401) redirect("/login");
  if (!response?.ok) return null;

  const data = (await response.json()) as { user: Account };
  return data.user;
}
