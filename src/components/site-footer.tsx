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

/**
 * Links: muted, brand blue on hover. A 44 px tap target on phones, tighter
 * from sm up (CLAUDE.md rule 5).
 */
const linkClass =
  "inline-flex min-h-11 items-center text-[15px] text-muted-foreground transition-colors hover:text-brand sm:min-h-8 lg:text-base";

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

/**
 * A group of links. Fades in from a slight blur as it scrolls into view
 * (`footer-reveal` in globals.css), each group a little after the one
 * before (`index`).
 */
function FooterGroup({
  title,
  index,
  children,
  className,
  listClassName,
}: {
  title: string;
  index: number;
  children: React.ReactNode;
  className?: string;
  listClassName?: string;
}) {
  return (
    <nav
      aria-label={title}
      className={cn("footer-reveal", className)}
      style={{ "--reveal-step": index } as React.CSSProperties}
    >
      <h2 className="text-sm font-semibold text-foreground lg:text-base">{title}</h2>
      <ul className={cn("mt-3 sm:mt-4 sm:space-y-1 lg:mt-5 lg:space-y-1.5", listClassName)}>{children}</ul>
    </nav>
  );
}

/**
 * The same full footer on every page, also in the form (owner, 2026-12-01):
 * links to every page and the profiles. Answers in the form survive
 * leaving it (draft).
 *
 * Light, after a reference the owner sent (2026-12-09): rounded top corners
 * on the page background, a soft brand-blue glow along the top edge, the
 * brand and profiles on the left and the link groups on the right. Built
 * with our tokens and fonts, and with a CSS-only reveal instead of the
 * reference's animation library, so the footer adds no JavaScript.
 *
 * Larger on desktop (owner, 2026-12-09): wider and bigger type. From lg the
 * brand, the line and the profiles form one row on top, so the link groups
 * get the full width; from xl the insurance links are in two columns, so
 * the footer is wide, not tall.
 */
export function SiteFooter() {
  return (
    <footer className="px-2 pt-8 sm:px-4 sm:pt-12">
      <div className="relative mx-auto w-full max-w-6xl rounded-t-[2rem] border-x border-t bg-[radial-gradient(40%_140px_at_50%_0%,color-mix(in_oklab,var(--brand)_10%,transparent),transparent)] px-6 pt-12 pb-8 sm:px-10 md:rounded-t-[3rem] lg:px-14 lg:pt-20 lg:pb-10 xl:max-w-7xl">
        {/* The glowing line on the top edge. */}
        <div
          aria-hidden
          className="absolute top-0 left-1/2 h-px w-1/3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand/60 blur-[2px]"
        />

        <div className="grid w-full gap-12 lg:gap-14">
          <div className="footer-reveal space-y-6 lg:flex lg:items-center lg:gap-12 lg:space-y-0 lg:border-b lg:pb-12" style={{ "--reveal-step": 0 } as React.CSSProperties}>
            <Link
              href="/"
              className="inline-flex min-h-11 items-center gap-3 font-heading text-xl font-semibold text-brand transition-opacity hover:opacity-80 lg:text-2xl"
            >
              <LogoMark className="size-9 lg:size-11" />
              {SITE.name}
            </Link>
            <p className="max-w-xs text-[15px] text-muted-foreground lg:max-w-md lg:flex-1 lg:text-base lg:leading-relaxed">
              Én formular for alle dine forsikringer. Op til 3 forsikringsselskaber og formidlere giver dig et tilbud.
            </p>
            <nav aria-label="Følg os" className="lg:ml-auto">
              <ul className="flex gap-2">
                {SITE.profiles.map((profile) => (
                  <li key={profile.href}>
                    <a
                      href={profile.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${profile.label} (åbner i et nyt vindue)`}
                      title={profile.label}
                      className="flex size-11 items-center justify-center rounded-full border border-border-control bg-card text-brand transition-colors hover:border-brand hover:text-primary focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-ring focus-visible:outline-none"
                    >
                      <SocialIcon network={profile.label} className="size-5" />
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4 lg:gap-x-12 xl:grid-cols-[2.2fr_1.6fr_1fr_1.2fr]">
            <FooterGroup title="Forsikringer" index={1} className="col-span-2 md:col-span-1" listClassName="grid grid-cols-2 gap-x-6 sm:space-y-0 sm:gap-y-1 md:grid-cols-1 lg:space-y-0 lg:gap-y-1.5 xl:grid-cols-2 xl:gap-x-10">
              {LANDING_PAGE_LIST.map((page) => (
                <li key={page.path}>
                  <Link href={page.path} className={linkClass}>
                    {INSURANCE_TYPE_INFO[page.insuranceType].shortLabel}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/tilbud" className={cn(linkClass, "font-semibold text-brand hover:text-primary")}>
                  Alle forsikringer
                </Link>
              </li>
            </FooterGroup>
            <FooterGroup title="Guides" index={2} className="col-span-2 md:col-span-1">
              {GUIDE_PAGES.map((page) => (
                <li key={page.path}>
                  <Link href={page.path} className={cn(linkClass, "py-1 sm:py-0.5")}>
                    {page.label}
                  </Link>
                </li>
              ))}
            </FooterGroup>
            <FooterGroup title="Om os" index={3}>
              {ABOUT_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </FooterGroup>
            <FooterGroup title="Dine data" index={4}>
              {LEGAL_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
              <li className="text-[15px] text-muted-foreground transition-colors hover:text-brand lg:text-base [&_button]:sm:min-h-8">
                <ConsentSettingsButton />
              </li>
            </FooterGroup>
          </div>
        </div>

        <p className="mt-14 border-t pt-6 text-sm text-muted-foreground lg:mt-20 lg:pt-8 lg:text-[15px]">
          © {SITE.name} · Drevet af {COMPANY.name}
          {COMPANY.cvr && <> · CVR {COMPANY.cvr}</>}
          {COMPANY.address && <> · {COMPANY.address}</>} ·{" "}
          <a href={`mailto:${SITE.email}`} className="underline-offset-4 hover:text-brand hover:underline">
            {SITE.email}
          </a>
        </p>
      </div>
    </footer>
  );
}
