"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Logo } from "@/components/logo";
import { QuoteLink } from "@/components/quote-link";
import { GUIDE_HUB, GUIDE_PAGES } from "@/config/guides";
import { LANDING_PAGE_FOOTER, landingPageShortLabel } from "@/config/landing-pages";
import { COMPANY, SITE } from "@/config/site";
import { isLpPath } from "@/lib/lp/path";
import { isQuoteFreePath } from "@/lib/quote-free-pages";
import { cn } from "@/lib/utils";
import { LpFooter } from "./lp/lp-footer";
import { ConsentSettingsButton } from "./consent-banner";
import { SocialIcon } from "./social-icons";

/**
 * Links: muted, brand blue on hover. A 44 px tap target on phones, tighter
 * from sm up (CLAUDE.md rule 5).
 */
const linkClass =
  "inline-flex min-h-11 items-center text-base text-muted-foreground transition-colors hover:text-brand sm:min-h-8 lg:text-base";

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
      <ul className={cn("mt-3 sm:mt-4 sm:space-y-1 lg:mt-6 lg:space-y-2", listClassName)}>{children}</ul>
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
  const pathname = usePathname();
  // In the form only the legal line, no menus that lead away from it, as
  // Valino and Findforsikring do (owner, 2026-12-16). The thank-you page
  // keeps the full footer.
  if (pathname === "/tilbud") return <FormFooter />;
  if (isLpPath(pathname)) return <LpFooter />;
  return (
    <footer className="page-container pt-section">
      <div className="relative rounded-t-[2rem] border-x border-t bg-[radial-gradient(40%_140px_at_50%_0%,color-mix(in_oklab,var(--brand)_10%,transparent),transparent)] px-6 pt-12 pb-8 sm:px-8 md:rounded-t-[3rem] lg:px-12 lg:pt-16 lg:pb-12">
        {/* The glowing line on the top edge. */}
        <div
          aria-hidden
          className="absolute top-0 left-1/2 h-px w-1/3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand/60 blur-[2px]"
        />

        <div className="grid w-full gap-12">
          <div className="footer-reveal space-y-6 lg:flex lg:items-center lg:gap-12 lg:space-y-0 lg:border-b lg:pb-12" style={{ "--reveal-step": 0 } as React.CSSProperties}>
            <Link
              href="/"
              className="inline-flex min-h-11 shrink-0 items-center rounded-md transition-opacity hover:opacity-80"
            >
              <Logo className="h-12 lg:h-14" />
            </Link>
            <p className="max-w-xs text-base text-muted-foreground lg:max-w-md lg:flex-1 lg:text-base">
              Én formular for alle dine forsikringer. Du får tilbud og vælger selv, om du vil skifte.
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

          <div className="grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-4 lg:gap-x-12 xl:grid-cols-[2.2fr_1.6fr_1fr_1.2fr]">
            <FooterGroup title="Forsikringer" index={1} className="col-span-2 md:col-span-1" listClassName="grid grid-cols-2 gap-x-6 sm:space-y-0 sm:gap-y-1 md:grid-cols-1 lg:space-y-0 lg:gap-y-2 xl:grid-cols-2 xl:gap-x-12">
              {LANDING_PAGE_FOOTER.map((page) => (
                <li key={page.path}>
                  <Link href={page.path} className={linkClass}>
                    {landingPageShortLabel(page)}
                  </Link>
                </li>
              ))}
              {!isQuoteFreePath(pathname) && (
                <li>
                  <QuoteLink href="/tilbud" className={cn(linkClass, "font-semibold text-brand hover:text-primary")}>
                    Alle forsikringer
                  </QuoteLink>
                </li>
              )}
            </FooterGroup>
            <FooterGroup title="Guides" index={2} className="col-span-2 md:col-span-1">
              {GUIDE_PAGES.map((page) => (
                <li key={page.path}>
                  <Link href={page.path} className={cn(linkClass, "py-1 sm:py-1")}>
                    {page.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href={GUIDE_HUB.path} className={cn(linkClass, "font-semibold text-brand hover:text-primary")}>
                  Se alle guides
                </Link>
              </li>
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
              <li className="text-base text-muted-foreground transition-colors hover:text-brand lg:text-base [&_button]:sm:min-h-8">
                <ConsentSettingsButton />
              </li>
            </FooterGroup>
          </div>
        </div>

        <p className="mt-12 border-t pt-6 text-sm text-muted-foreground lg:mt-16 lg:pt-8 lg:text-base">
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

/**
 * The footer in the form: who we are and the legal links in one quiet line.
 * Company details stay one tap away (the e-commerce rules), without the
 * menus that would pull people out of the form.
 */
function FormFooter() {
  return (
    <footer className="page-container pt-12 pb-6">
      <div className="flex flex-col gap-x-6 gap-y-2 border-t pt-6 text-sm text-muted-foreground sm:flex-row sm:flex-wrap sm:items-center">
        <p>
          © {SITE.name}
          {COMPANY.cvr && <> · CVR {COMPANY.cvr}</>}
        </p>
        <ul className="flex flex-wrap gap-x-4">
          {LEGAL_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="inline-flex min-h-11 items-center underline-offset-4 hover:text-brand hover:underline"
              >
                {link.label}
              </Link>
            </li>
          ))}
          <li className="[&_button]:min-h-11">
            <ConsentSettingsButton />
          </li>
        </ul>
      </div>
    </footer>
  );
}
