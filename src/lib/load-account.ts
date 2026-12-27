import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

export type Account = {
  name: string;
  email: string;
  role: "user" | "operator" | "admin";
  image: string | null;
};

type AccountResult =
  | { status: "signed-in"; account: Account }
  | { status: "signed-out" | "unavailable" };

export const readAccount = cache(async (): Promise<AccountResult> => {
  const cookie = (await headers()).get("cookie");
  if (!cookie) return { status: "signed-out" };

  const apiUrl = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/+$/, "");
  const response = await fetch(apiUrl + "/api/account", {
    headers: { cookie },
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
  }).catch(() => null);

  if (response?.status === 401) return { status: "signed-out" };
  if (!response?.ok) return { status: "unavailable" };

  const data = await response.json().catch(() => null) as { user?: Partial<Account> } | null;
  const user = data?.user;
  if (!user || typeof user.name !== "string" || typeof user.email !== "string"
    || (user.role !== "user" && user.role !== "operator" && user.role !== "admin")) {
    return { status: "unavailable" };
  }

  const image = typeof user.image === "string" ? URL.parse(user.image) : null;
  return {
    status: "signed-in",
    account: {
      name: user.name,
      email: user.email,
      role: user.role,
      image: image?.protocol === "https:" && !image.username && !image.password ? image.href : null,
    },
  };
});

export async function loadAccount() {
  const result = await readAccount();
  if (result.status === "signed-out") redirect("/login");
  return result.status === "signed-in" ? result.account : null;
}
