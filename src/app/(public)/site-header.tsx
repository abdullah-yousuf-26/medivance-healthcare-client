"use client";

import Link from "next/link";
import { AccountLinks } from "./auth-controls";
import { useEffect, useRef, useState } from "react";
import { Brand, publicLinks } from "./site-navigation";

export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) return;

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButton.current?.focus();
      }
    }

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-20 border-b border-brand-border bg-brand-background/95 backdrop-blur">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex min-h-16 items-center justify-between gap-3">
          <Brand onNavigate={() => setMenuOpen(false)} />

          <nav aria-label="Main navigation" className="hidden items-center gap-2 lg:flex">
            {publicLinks.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="rounded-lg px-3 py-2 text-sm font-semibold text-brand-ink hover:bg-brand-accent focus-visible:outline-2 focus-visible:outline-brand-primary"
              >
                {label}
              </Link>
            ))}
            <AccountLinks />
          </nav>

          <button
            ref={menuButton}
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen(!menuOpen)}
            className="min-h-11 rounded-lg border border-brand-border px-3 text-sm font-semibold text-brand-primary hover:bg-brand-accent focus-visible:outline-2 focus-visible:outline-brand-primary lg:hidden"
          >
            {menuOpen ? "Close menu" : "Menu"}
          </button>
        </div>

        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          hidden={!menuOpen}
          className="border-t border-brand-border py-2 lg:hidden"
        >
          {publicLinks.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setMenuOpen(false)}
              className="flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold text-brand-ink hover:bg-brand-accent focus-visible:outline-2 focus-visible:outline-brand-primary"
            >
              {label}
            </Link>
          ))}
          <div className="border-t border-brand-border px-2 pt-3 pb-1">
            <AccountLinks onNavigate={() => setMenuOpen(false)} />
          </div>
        </nav>
      </div>
    </header>
  );
}
