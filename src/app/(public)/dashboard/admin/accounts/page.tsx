"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { authenticatedRequest } from "../../../../../lib/authenticated-api";
import { authClient } from "../../../../../lib/auth-client";

const roleLabels = { user: "Patient", operator: "Operator", admin: "Admin" } as const;
type Role = keyof typeof roleLabels;

type Account = {
  id: string;
  name: string;
  email: string;
  role: Role;
  suspended: boolean;
  isSelf: boolean;
};
type AccountPage = { accounts: Account[]; page: number; hasMore: boolean };
type Change = { action: "suspend" | "reactivate" } | { action: "role"; role: Role };
const path = "/api/admin/accounts";
const buttonClass = "min-h-10 rounded-lg border border-brand-border bg-white px-3 text-sm font-semibold text-brand-primary hover:bg-brand-accent focus-visible:outline-2 focus-visible:outline-brand-primary disabled:opacity-60";
const inputClass = "mt-1 w-full rounded-lg border border-brand-border bg-white px-3 py-2.5 font-normal focus:outline-2 focus:outline-brand-primary";

function AccountControls({ account, busy, change }: {
  account: Account;
  busy: boolean;
  change: (payload: Change) => void;
}) {
  const [selected, setSelected] = useState<Role>(account.role);

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    change({ action: "role", role: selected });
  }

  return (
    <div className="mt-3 flex flex-wrap items-end gap-3">
      <form method="post" onSubmit={save} className="flex flex-wrap items-end gap-2">
        <label className="text-sm font-semibold">
          Account role
          <select value={selected} onChange={(event) => setSelected(event.target.value as Role)} className={inputClass} disabled={busy}>
            {Object.entries(roleLabels).map(([role, label]) => <option key={role} value={role}>{label}</option>)}
          </select>
        </label>
        <button type="submit" className={buttonClass} disabled={busy || selected === account.role}>Save role</button>
      </form>
      <button type="button" className={buttonClass} disabled={busy}
        onClick={() => change({ action: account.suspended ? "reactivate" : "suspend" })}>
        {account.suspended ? "Reactivate account" : "Suspend account"}
      </button>
    </div>
  );
}

function Accounts() {
  const [records, setRecords] = useState<AccountPage | null>(null);
  const [query, setQuery] = useState({ search: "", page: 1 });
  const [refresh, setRefresh] = useState(0);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ q: query.search, page: String(query.page) });
    authenticatedRequest<AccountPage>(`${path}?${params}`)
      .then((data) => {
        if (active) {
          setRecords(data);
          setError("");
        }
      })
      .catch((failure: unknown) => {
        if (active) setError(failure instanceof Error ? failure.message : "Could not load accounts.");
      });
    return () => { active = false; };
  }, [query, refresh]);

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setRecords(null);
    setNotice("");
    setError("");
    setQuery({ search: String(form.get("q") || "").trim(), page: 1 });
  }

  function goTo(page: number) {
    setRecords(null);
    setNotice("");
    setError("");
    setQuery((current) => ({ ...current, page }));
  }

  async function update(account: Account, change: Change) {
    setBusy(true);
    setNotice("");
    setError("");
    try {
      const result = await authenticatedRequest<{ changed: boolean }>(`${path}/${encodeURIComponent(account.id)}`, {
        method: "PATCH",
        body: JSON.stringify(change),
      });
      setNotice(result.changed ? "Account updated." : "This account already has that setting.");
      setRefresh((count) => count + 1);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not update the account.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <form method="post" onSubmit={search} className="mt-5 flex flex-wrap items-end gap-3">
        <label className="min-w-0 text-sm font-semibold">
          Search by name or email
          <input name="q" maxLength={100} className={inputClass} />
        </label>
        <button type="submit" className={buttonClass} disabled={busy}>Search</button>
      </form>
      {notice && <p role="status" className="mt-4 text-sm font-semibold text-brand-primary">{notice}</p>}
      {error && <p role="alert" className="mt-4 rounded-xl bg-brand-accent p-3 text-sm">{error}</p>}
      {!records && !error && <p role="status" className="mt-4 text-sm text-brand-muted">Loading accounts…</p>}
      {records?.accounts.length === 0 && <p className="mt-4 text-sm text-brand-muted">No accounts match your search.</p>}
      {records && records.accounts.length > 0 && (
        <ul className="mt-5 grid gap-3">
          {records.accounts.map((account) => (
            <li key={account.id} className="rounded-2xl border border-brand-border bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="break-words font-bold">{account.name}</h2>
                  <p className="break-all text-sm text-brand-muted">{account.email}</p>
                </div>
                <span className="rounded-full bg-brand-accent px-3 py-1 text-sm font-semibold">
                  {roleLabels[account.role]} · {account.suspended ? "Suspended" : "Active"}
                </span>
              </div>
              {account.isSelf ? (
                <p className="mt-3 text-sm text-brand-muted">Your account</p>
              ) : (
                <AccountControls key={account.role} account={account} busy={busy} change={(change) => void update(account, change)} />
              )}
            </li>
          ))}
        </ul>
      )}
      {records && (records.page > 1 || records.hasMore) && (
        <nav aria-label="Account pages" className="mt-4 flex flex-wrap items-center gap-3">
          <button type="button" className={buttonClass} disabled={busy || records.page <= 1} onClick={() => goTo(records.page - 1)}>Previous</button>
          <span className="text-sm text-brand-muted">Page {records.page}</span>
          <button type="button" className={buttonClass} disabled={busy || !records.hasMore} onClick={() => goTo(records.page + 1)}>Next</button>
        </nav>
      )}
    </>
  );
}

export default function AdminAccountsPage() {
  const { data, isPending, error } = authClient.useSession();

  return (
    <section aria-labelledby="accounts-heading" className="mx-auto max-w-4xl">
      <Link href="/dashboard/admin" className="text-sm font-semibold text-brand-primary underline">Admin dashboard</Link>
      <h1 id="accounts-heading" className="mt-3 text-3xl font-extrabold">Account management</h1>
      <p className="mt-2 text-sm text-brand-muted">Suspension and role changes sign the affected user out.</p>
      {isPending ? (
        <p role="status" className="mt-4 text-brand-muted">Checking your account…</p>
      ) : error ? (
        <p role="alert" className="mt-4">Could not load your account. Refresh to try again.</p>
      ) : data?.user ? (
        <Accounts key={data.user.id} />
      ) : (
        <p className="mt-4">
          <Link href="/login" className="font-semibold text-brand-primary underline">Log in</Link> with your Admin account.
        </p>
      )}
    </section>
  );
}
