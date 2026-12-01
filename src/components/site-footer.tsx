"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { LogoMark } from "@/components/logo-mark";
import { LANDING_PAGE_LIST } from "@/config/landing-pages";
import { INSURANCE_TYPE_INFO } from "@/config/forms/insurance-types";
import { COMPANY, SITE } from "@/config/site";
import { cn } from "@/lib/utils";
import { ConsentSettingsButton } from "./consent-banner";

/** Links on the dark footer card: large, white, a 44 px tap target. */
const linkClass =
  "flex min-h-11 items-center text-base text-white underline-offset-4 transition-opacity hover:opacity-70 sm:min-h-10";

const ABOUT_LINKS = [
  { href: "/om-os", label: "Om os" },
  { href: "/partnere", label: "Partnere" },
  { href: "/bliv-partner", label: "Bliv partner" },
  { href: "/kontakt", label: "Kontakt" },
];

const LEGAL_LINKS = [
  { href: "/privatlivspolitik", label: "Privatlivspolitik" },
  { href: "/samtykke", label: "Samtykke" },
  { href: "/cookiepolitik", label: "Cookiepolitik" },
  { href: "/betingelser", label: "Betingelser" },
];

function FooterGroup({
  title,
  children,
  className,
  listClassName,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
  listClassName?: string;
}) {
  return (
    <nav aria-label={title} className={className}>
      <h2 className="text-base font-semibold text-white/60">{title}</h2>
      <ul className={cn("mt-3", listClassName)}>{children}</ul>
    </nav>
  );
}

/**
 * The card both footers sit on (after saphe.com, owner 2026-12-01): a dark
 * brand-blue card with rounded corners, inset from the screen edges, with the
 * house mark large and faint in the background.
 */
function FooterCard({
  children,
  className,
  mark = true,
}: {
  children: React.ReactNode;
  className?: string;
  /** The large faint house in the background (too big for the small form footer). */
  mark?: boolean;
}) {
  return (
    <footer className="px-2 pt-2 pb-2 sm:px-4 sm:pt-4 sm:pb-4">
      <div
        className={cn(
          "relative isolate overflow-hidden rounded-[28px] bg-primary text-primary-foreground",
          className,
        )}
      >
        {mark && (
          <LogoMark
            inverse
            className="pointer-events-none absolute -right-16 -bottom-10 -z-10 size-[26rem] opacity-[0.07] sm:size-[34rem]"
          />
        )}
        {children}
      </div>
    </footer>
  );
}

/** The form (and its thank-you page) gets a small footer without exits. */
function isFunnel(pathname: string): boolean {
  return pathname === "/tilbud" || pathname.startsWith("/tilbud/");
}

/**
 * In the form: only what must be there (company, privacy, terms, cookie
 * settings), opened in a new tab so the form is not lost. Everywhere else:
 * links to every page, the profiles and the name in large type.
 */
export function SiteFooter() {
  const pathname = usePathname();
  if (isFunnel(pathname)) {
    return <FunnelFooter />;
  }
  return (
    <FooterCard>
      <div className="mx-auto w-full max-w-5xl px-6 pt-12 pb-8 sm:px-10 sm:pt-16">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-5">
          <FooterGroup title="Forsikringer" className="col-span-2" listClassName="grid grid-cols-2 gap-x-6">
            {LANDING_PAGE_LIST.map((page) => (
              <li key={page.path}>
                <Link href={page.path} className={linkClass}>
                  {INSURANCE_TYPE_INFO[page.insuranceType].shortLabel}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/tilbud" className={linkClass}>
                Alle forsikringer
              </Link>
            </li>
          </FooterGroup>
          <FooterGroup title="Om os">
            {ABOUT_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={linkClass}>
                  {link.label}
                </Link>
              </li>
            ))}
          </FooterGroup>
          <FooterGroup title="Dine data">
            {LEGAL_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={linkClass}>
                  {link.label}
                </Link>
              </li>
            ))}
            <li className="text-base text-white [&_button]:transition-opacity [&_button:hover]:opacity-70">
              <ConsentSettingsButton />
            </li>
          </FooterGroup>
          <FooterGroup title="Følg os">
            {SITE.profiles.map((profile) => (
              <li key={profile.href}>
                <a href={profile.href} target="_blank" rel="noopener noreferrer" className={linkClass}>
                  {profile.label}
                </a>
              </li>
            ))}
          </FooterGroup>
        </div>

        <p className="mt-14 max-w-md text-base text-white/70">
          Én formular. Tilbud fra forsikringsselskaber og -formidlere. Gratis og uforpligtende.
        </p>
        <p
          aria-hidden
          className="mt-4 font-heading text-[2.6rem] leading-none font-semibold tracking-tight text-white/90 sm:text-7xl"
        >
          {SITE.name}
        </p>
        <p className="mt-8 border-t border-white/15 pt-5 text-sm text-white/60">
          © {SITE.name} · Drevet af {COMPANY.name}
          {COMPANY.cvr && <> · CVR {COMPANY.cvr}</>}
          {COMPANY.address && <> · {COMPANY.address}</>} ·{" "}
          <a href={`mailto:${SITE.email}`} className="underline-offset-4 hover:underline">
            {SITE.email}
          </a>
        </p>
      </div>
    </FooterCard>
  );
}

function FunnelFooter() {
  return (
    <FooterCard mark={false}>
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center gap-x-6 px-6 py-4 text-sm text-white/70 sm:px-10">
        <p className="w-full py-2 sm:w-auto">
          © {SITE.name} · Drevet af {COMPANY.name}
        </p>
        {[
          { href: "/privatlivspolitik", label: "Privatlivspolitik" },
          { href: "/betingelser", label: "Betingelser" },
        ].map((link) => (
          <a
            key={link.href}
            href={link.href}
            target="_blank"
            rel="noopener"
            className="flex min-h-11 items-center text-white underline-offset-4 hover:underline"
          >
            {link.label}
          </a>
        ))}
        <span className="text-white">
          <ConsentSettingsButton />
        </span>
      </div>
    </FooterCard>
  );
}
