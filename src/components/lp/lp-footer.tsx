"use client";

import Link from "next/link";

import { ConsentSettingsButton } from "@/components/consent-banner";
import { COMPANY, SITE } from "@/config/site";
import { useConsent } from "@/lib/tracking/consent-context";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/partnere", label: "Se, hvem der kan kontakte dig" },
  { href: "/privatlivspolitik", label: "Privatlivspolitik" },
  { href: "/samtykke", label: "Samtykke" },
];

/**
 * Footer of the ad landing pages (/lp/...): only these three links (owner,
 * 2026-12-30), in a new tab so the answers stay on the screen. The company
 * line is required by e-handelsloven § 7, and the cookie settings button
 * because consent must be as easy to withdraw as to give.
 */
export function LpFooter() {
  const { ready, consent, settingsOpen } = useConsent();
  const bannerShown = ready && (!consent || settingsOpen);
  return (
    // Room to scroll everything clear of the cookie bar while it is open.
    <footer className={cn("mx-auto w-full max-w-form px-page pt-8 pb-6", bannerShown && "pb-72")}>
      <div className="border-t pt-4 text-sm text-muted-foreground">
        <ul className="flex flex-wrap gap-x-4">
          {LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                target="_blank"
                prefetch={false}
                className="inline-flex min-h-11 items-center underline-offset-4 hover:text-brand hover:underline"
              >
                {link.label}
              </Link>
            </li>
          ))}
          <li>
            <ConsentSettingsButton />
          </li>
        </ul>
        <p className="mt-2">
          {SITE.name} drives af {COMPANY.name}
          {COMPANY.cvr && <>, CVR {COMPANY.cvr}</>}
          {COMPANY.address && <>, {COMPANY.address}</>}
        </p>
      </div>
    </footer>
  );
}
