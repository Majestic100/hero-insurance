"use client";

import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import { GuidedChat } from "@/components/guided-chat";
import { QuoteLink } from "@/components/quote-link";
import { findLandingPage, landingPageQuoteHref } from "@/config/landing-pages";
import { isLpPath } from "@/lib/lp/path";
import { isQuoteFreePath } from "@/lib/quote-free-pages";

/** How far down (px) the user must scroll before the button shows. */
const SHOW_AFTER = 400;

/**
 * A small "Få tilbud" button fixed at the bottom of the screen (owner,
 * 2026-12-01, after saphe.com's floating button), so the form is one tap
 * away wherever the user is. It shows once the user has scrolled past the
 * top, hides again when the footer comes into view (so it never covers its
 * links), and is left out of the form itself and the pages about named insurers.
 *
 * Phones get a centred pill. Computers get the guided chat in the bottom
 * right corner instead (owner, 2026-12-08, see GuidedChat).
 */
export function FloatingCta({
  guideHrefs,
}: {
  /** The form link of each guide that opens it with insurances already chosen, by path. */
  guideHrefs: Readonly<Record<string, string>>;
}) {
  const pathname = usePathname();
  const hiddenHere =
    pathname === "/tilbud" || pathname.startsWith("/tilbud/") || isLpPath(pathname) || isQuoteFreePath(pathname);
  const [scrolled, setScrolled] = useState(false);
  const [footerInView, setFooterInView] = useState(false);

  useEffect(() => {
    if (hiddenHere) return;
    const onScroll = () => setScrolled(window.scrollY > SHOW_AFTER);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const footer = document.querySelector("footer");
    const observer = footer
      ? new IntersectionObserver(([entry]) => setFooterInView(entry.isIntersecting))
      : null;
    if (footer && observer) observer.observe(footer);

    return () => {
      window.removeEventListener("scroll", onScroll);
      observer?.disconnect();
    };
  }, [hiddenHere, pathname]);

  if (hiddenHere) return null;
  const visible = scrolled && !footerInView;
  // The button does the same as the page's own: the form with the page's
  // types preselected, or on the car pages back to the plate check.
  const landingPage = findLandingPage(pathname);
  const onCarPage = landingPage?.plateCheck === true;
  const quoteHref = landingPage ? landingPageQuoteHref(landingPage) : (guideHrefs[pathname] ?? "/tilbud");

  // The checklist has its own button, with the visitor's answers in it.
  const ownButton = pathname === "/guide/forsikringstjek";

  return (
    <>
      {/* Phones: a centred pill. White with a blue ring, so it stands out on
          both the white and the blue sections. */}
      <div
        // Hidden: out of view, not clickable and not reachable by keyboard.
        inert={!visible}
        hidden={ownButton}
        aria-hidden={!visible}
        className={`pointer-events-none fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex justify-center px-4 transition-all duration-300 ease-out motion-reduce:transition-none md:hidden ${
          visible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
        }`}
      >
        <CtaLink href={onCarPage ? "#tjek-din-bil" : quoteHref}>
          {onCarPage ? "Tjek din bil" : "Få tilbud"}
          <ArrowRightIcon aria-hidden className="size-4" />
        </CtaLink>
      </div>

      {/* Computers: the guided chat in the bottom right corner. */}
      <GuidedChat visible={visible} />
    </>
  );
}

/** A link to a place on the page, the form link for everything else. */
function CtaLink({ href, children }: { href: string; children: ReactNode }) {
  const className =
    "pointer-events-auto inline-flex h-12 items-center gap-2 rounded-full border-2 border-brand bg-white px-6 font-semibold text-brand shadow-xl shadow-primary/30 transition-colors hover:bg-secondary focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-ring focus-visible:outline-none";
  return href.startsWith("#") ? (
    <Link href={href} className={className}>
      {children}
    </Link>
  ) : (
    <QuoteLink href={href} className={className}>
      {children}
    </QuoteLink>
  );
}
