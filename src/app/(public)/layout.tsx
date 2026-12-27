import Link from "next/link";
import type { ReactNode } from "react";
import SiteHeader from "./site-header";
import { Brand, publicLinks } from "./site-navigation";

const footerLinks = [
  ...publicLinks,
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only rounded-lg bg-brand-primary px-4 py-3 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-30"
      >
        Skip to content
      </a>

      <SiteHeader />

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl flex-1 scroll-mt-24 px-5 pt-6 pb-14 sm:px-8 sm:pt-10"
      >
        {children}
      </main>

      <footer className="border-t border-brand-border bg-white">
        <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
          <div className="flex flex-col items-start gap-6 sm:flex-row sm:justify-between">
            <div>
              <Brand />
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-brand-muted">
                For medical advice, speak with a qualified healthcare professional.
              </p>
            </div>

            <nav
              aria-label="Footer navigation"
              className="flex flex-wrap gap-x-5 gap-y-3"
            >
              {footerLinks.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  className="rounded-sm text-sm font-semibold text-brand-ink hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-primary"
                >
                  {label}
                </Link>
              ))}
            </nav>
          </div>

          <p className="mt-6 border-t border-brand-border pt-4 text-sm text-brand-muted">
            &copy; MediVance Healthcare
          </p>
        </div>
      </footer>
    </div>
  );
}