import Image from "next/image";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { readAccount } from "../../lib/load-account";
import SiteHeader from "./site-header";
import { Brand, publicLinks } from "./site-navigation";
import "./medivance-redesign.css";

const footerLinks = [
  ...publicLinks,
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];
const footerLink = "rounded-sm text-sm font-semibold text-brand-ink hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-primary";
const xLogo = "https://about.x.com/content/dam/about-twitter/x/large-x-logo.png.twimg.1920.png";

async function AccountHeader() {
  const result = await readAccount();
  if (result.status !== "signed-in") return <SiteHeader account={null} />;
  const { name, role, image } = result.account;
  return <SiteHeader account={{ name, role, image }} />;
}

function SiteFooter() {
  const xProfile = URL.parse(process.env.X_PROFILE_URL?.trim() ?? "");
  const xHandle = xProfile?.origin === "https://x.com" && !xProfile.username && !xProfile.password
    ? /^\/([a-z0-9_]{1,15})\/?$/i.exec(xProfile.pathname)?.[1]
    : undefined;

  return (
    <footer className="border-t border-brand-border bg-white">
      <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
        <div className="grid gap-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div>
            <Brand showLogo />
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-brand-muted">
              For medical advice, speak with a qualified healthcare professional.
            </p>
            {xHandle && (
              <a href={"https://x.com/" + xHandle} className={"mt-4 inline-flex min-h-10 items-center gap-2 " + footerLink}>
                <Image src={xLogo} alt="" width={18} height={18} unoptimized className="size-[18px] object-contain" />
                Follow on X
              </a>
            )}
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap content-start gap-x-5 gap-y-3 sm:justify-end">
            {footerLinks.map(({ href, label }) => (
              <Link key={href} href={href} className={footerLink}>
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
  );
}

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only rounded-lg bg-brand-primary px-4 py-3 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-30"
      >
        Skip to content
      </a>

      <Suspense fallback={<SiteHeader account={null} loading />}>
        <AccountHeader />
      </Suspense>

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl flex-1 scroll-mt-24 px-5 pt-6 pb-14 sm:px-8 sm:pt-10"
      >
        {children}
      </main>

      <SiteFooter />
    </div>
  );
}