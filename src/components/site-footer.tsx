"use client";

import Link from "next/link";

import { LogoMark } from "@/components/logo-mark";
import { GUIDE_PAGES } from "@/config/guides";
import { LANDING_PAGE_LIST } from "@/config/landing-pages";
import { INSURANCE_TYPE_INFO } from "@/config/forms/insurance-types";
import { COMPANY, SITE } from "@/config/site";
import { cn } from "@/lib/utils";
import { ConsentSettingsButton } from "./consent-banner";
import { SocialIcon } from "./social-icons";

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
function FooterCard({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <footer className="px-2 pt-2 pb-2 sm:px-4 sm:pt-4 sm:pb-4">
      <div
        className={cn(
          "relative isolate overflow-hidden rounded-[28px] bg-primary text-primary-foreground",
          className,
        )}
      >
        <LogoMark
          inverse
          className="pointer-events-none absolute -right-16 -bottom-10 -z-10 size-[26rem] opacity-[0.07] sm:size-[34rem]"
        />
        {children}
      </div>
    </footer>
  );
}

/**
 * The same full footer on every page, also in the form (owner, 2026-12-01):
 * links to every page and the profiles. Answers in the form survive
 * leaving it (draft). Insurance types and guides are separate groups
 * (owner, 2026-12-09), and the profiles are logos next to the brand.
 */
export function SiteFooter() {
  return (
    <FooterCard>
      <div className="mx-auto w-full max-w-5xl px-6 pt-12 pb-8 sm:px-10 sm:pt-16">
        <div className="flex flex-wrap items-center justify-between gap-6 border-b border-white/15 pb-10">
          <Link
            href="/"
            className="flex min-h-11 items-center gap-3 font-heading text-xl font-semibold text-white transition-opacity hover:opacity-80"
          >
            <LogoMark inverse className="size-9" />
            {SITE.name}
          </Link>
          <nav aria-label="Følg os">
            <ul className="flex gap-3">
              {SITE.profiles.map((profile) => (
                <li key={profile.href}>
                  <a
                    href={profile.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${profile.label} (åbner i et nyt vindue)`}
                    title={profile.label}
                    className="flex size-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:ring-[3px] focus-visible:ring-white/50 focus-visible:outline-none"
                  >
                    {/* All white: Trustpilot's green on the blue is 2.7:1, under
                        the 3:1 WCAG asks of icons. */}
                    <SocialIcon network={profile.label} className="size-5" />
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4 lg:grid-cols-12">
          <FooterGroup
            title="Forsikringer"
            className="col-span-2 lg:col-span-5"
            listClassName="grid grid-cols-2 gap-x-6"
          >
            {LANDING_PAGE_LIST.map((page) => (
              <li key={page.path}>
                <Link href={page.path} className={linkClass}>
                  {INSURANCE_TYPE_INFO[page.insuranceType].shortLabel}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/tilbud" className={cn(linkClass, "font-semibold")}>
                Alle forsikringer
              </Link>
            </li>
          </FooterGroup>
          <FooterGroup title="Guides" className="col-span-2 lg:col-span-3">
            {GUIDE_PAGES.map((page) => (
              <li key={page.path}>
                <Link href={page.path} className={linkClass}>
                  {page.label}
                </Link>
              </li>
            ))}
          </FooterGroup>
          <FooterGroup title="Om os" className="lg:col-span-2">
            {ABOUT_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={linkClass}>
                  {link.label}
                </Link>
              </li>
            ))}
          </FooterGroup>
          <FooterGroup title="Dine data" className="lg:col-span-2">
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
        </div>

        <p className="mt-14 border-t border-white/15 pt-5 text-sm text-white/60">
          © {SITE.name} · Drevet af {COMPANY.name}
          {COMPANY.cvr && <> · CVR {COMPANY.cvr}</>}
          {COMPANY.address && <> · {COMPANY.address}</>} ·{" "}
          <a
            href={`mailto:${SITE.email}`}
            className="underline-offset-4 hover:underline"
          >
            {SITE.email}
          </a>
        </p>
      </div>
    </FooterCard>
  );
}
