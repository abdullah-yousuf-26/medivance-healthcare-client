"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Account } from "../../lib/load-account";
import { SignOutButton } from "./auth-controls";
import { Brand, publicLinks } from "./site-navigation";

const accountRoutes = {
  user: { label: "Patient", dashboard: "/dashboard/patient", quickLink: "/my-appointments", quickLabel: "My appointments" },
  operator: { label: "Operator", dashboard: "/dashboard/operator", quickLink: "/dashboard/operator/patients", quickLabel: "Schedule queue" },
  admin: { label: "Admin", dashboard: "/dashboard/admin", quickLink: "/dashboard/admin/support", quickLabel: "Support tickets" },
} as const;

const focusClass = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary";
const navLink = "rounded-lg px-2.5 py-2 text-sm font-semibold text-brand-ink hover:bg-brand-accent " + focusClass;
const accountLink = "block rounded-lg px-3 py-2.5 text-sm font-semibold text-brand-ink hover:bg-brand-accent " + focusClass;
type Panel = "navigation" | "account" | null;
type HeaderAccount = Pick<Account, "name" | "role" | "image">;

function GuestLinks({ onNavigate }: { onNavigate: () => void }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Link href="/login" onClick={onNavigate} className={navLink}>Log in</Link>
      <Link href="/register" onClick={onNavigate} className={"rounded-lg bg-brand-primary px-3 py-2 text-sm font-semibold text-white hover:bg-brand-primary-hover " + focusClass}>
        Register
      </Link>
    </div>
  );
}

function AccountAvatar({ account }: { account: HeaderAccount }) {
  const [failedImage, setFailedImage] = useState<string | null>(null);
  const image = account.image;
  if (image && image !== failedImage) {
    return (
      <Image
        src={image}
        alt=""
        width={36}
        height={36}
        unoptimized
        referrerPolicy="no-referrer"
        onError={() => setFailedImage(image)}
        className="size-9 shrink-0 rounded-full border border-brand-border bg-brand-accent object-cover"
      />
    );
  }

  const initial = Array.from(account.name.trim())[0]?.toUpperCase() || "?";
  return (
    <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-accent text-sm font-bold text-brand-primary">
      {initial}
    </span>
  );
}

export default function SiteHeader({ account, loading = false }: { account: HeaderAccount | null; loading?: boolean }) {
  const [panel, setPanel] = useState<Panel>(null);
  const [signedOut, setSignedOut] = useState(false);
  const header = useRef<HTMLElement>(null);
  const accountGroup = useRef<HTMLDivElement>(null);
  const accountButton = useRef<HTMLButtonElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const links = account ? accountRoutes[account.role] : null;

  useEffect(() => {
    if (!panel) return;

    function handleKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setPanel(null);
      (panel === "account" ? accountButton : menuButton).current?.focus();
    }

    function handlePointer(event: PointerEvent) {
      if (!(event.target instanceof Node)) return;
      const activeGroup = panel === "account" ? accountGroup.current : header.current;
      if (!activeGroup?.contains(event.target)) setPanel(null);
    }

    document.addEventListener("keydown", handleKey);
    document.addEventListener("pointerdown", handlePointer);
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.removeEventListener("pointerdown", handlePointer);
    };
  }, [panel]);

  useEffect(() => {
    if (!signedOut) return;
    const timer = window.setTimeout(() => setSignedOut(false), 4000);
    return () => window.clearTimeout(timer);
  }, [signedOut]);

  function closePanel() {
    setPanel(null);
  }

  function completeSignOut() {
    closePanel();
    setSignedOut(true);
  }

  return (
    <>
      <header ref={header} className="sticky top-0 z-20 border-b border-brand-border bg-brand-background/95 backdrop-blur">
        <div className="mx-auto grid min-h-16 max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 px-4 sm:px-8 lg:flex lg:gap-x-4">
          <Brand showLogo onNavigate={closePanel} />

          <div className="flex items-center justify-end gap-2 lg:order-3">
            {account && links ? (
              <div ref={accountGroup} className="relative">
                <button
                  ref={accountButton}
                  type="button"
                  aria-label={"Account menu for " + account.name}
                  aria-expanded={panel === "account"}
                  aria-controls="account-navigation"
                  onClick={() => setPanel(panel === "account" ? null : "account")}
                  className={"flex min-h-11 items-center gap-2 rounded-xl border border-brand-border bg-white px-1.5 py-1 text-left hover:bg-brand-accent xl:px-2 " + focusClass}
                >
                  <AccountAvatar account={account} />
                  <span className="hidden max-w-28 xl:block">
                    <span className="block truncate text-sm font-semibold">{account.name}</span>
                    <span className="mt-0.5 inline-block rounded-full bg-brand-accent px-2 text-xs font-semibold text-brand-primary">{links.label}</span>
                  </span>
                  <span aria-hidden="true" className="mr-0.5 size-2 rotate-45 border-r-2 border-b-2 border-brand-primary" />
                </button>

                <div id="account-navigation" hidden={panel !== "account"} className="absolute right-0 top-full z-30 mt-2 w-64 max-w-[85vw] rounded-xl border border-brand-border bg-white shadow-lg">
                  <div className="border-b border-brand-border px-4 py-3">
                    <p className="break-words font-semibold">{account.name}</p>
                    <span className="mt-1 inline-block rounded-full bg-brand-accent px-2 py-0.5 text-xs font-semibold text-brand-primary">{links.label}</span>
                  </div>
                  <nav aria-label="Account links" className="grid p-2">
                    <Link href="/account" className={accountLink} onClick={closePanel}>My account</Link>
                    <Link href={links.dashboard} className={accountLink} onClick={closePanel}>Dashboard</Link>
                    <Link href={links.quickLink} className={accountLink} onClick={closePanel}>{links.quickLabel}</Link>
                    <Link href="/profile" className={accountLink} onClick={closePanel}>Profile settings</Link>
                  </nav>
                  <SignOutButton onSignedOut={completeSignOut} />
                </div>
              </div>
            ) : loading ? (
              <span aria-hidden="true" className="hidden w-24 lg:block" />
            ) : (
              <div className="hidden lg:block"><GuestLinks onNavigate={closePanel} /></div>
            )}

            <button
              ref={menuButton}
              type="button"
              aria-label={panel === "navigation" ? "Close navigation" : "Open navigation"}
              aria-expanded={panel === "navigation"}
              aria-controls="main-navigation"
              onClick={() => setPanel(panel === "navigation" ? null : "navigation")}
              className={"grid size-11 place-items-center rounded-lg border border-brand-border bg-white text-brand-primary lg:hidden " + focusClass}
            >
              <span aria-hidden="true" className="grid w-[18px] gap-1">
                <span className="h-0.5 rounded-full bg-current" />
                <span className="h-0.5 rounded-full bg-current" />
                <span className="h-0.5 rounded-full bg-current" />
              </span>
            </button>
          </div>

          <nav
            id="main-navigation"
            aria-label="Main navigation"
            className={(panel === "navigation" ? "flex " : "hidden ") + "col-span-2 flex-col gap-1 border-t border-brand-border py-2 lg:order-2 lg:ml-auto lg:flex lg:flex-row lg:items-center lg:border-t-0 lg:py-0"}
          >
            {publicLinks.map(({ href, label }) => (
              <Link key={href} href={href} className={navLink} onClick={closePanel}>
                {label}
              </Link>
            ))}
            {!account && !loading && (
              <div className="mt-1 border-t border-brand-border pt-2 lg:hidden">
                <GuestLinks onNavigate={closePanel} />
              </div>
            )}
          </nav>
        </div>
      </header>
      <div role="status" className="pointer-events-none fixed right-4 bottom-4 z-40 sm:right-6 sm:bottom-6">
        {signedOut && (
          <p className="rounded-xl border border-brand-border bg-white px-4 py-3 text-sm font-semibold text-brand-ink shadow-lg">
            You’re logged out.
          </p>
        )}
      </div>
    </>
  );
}