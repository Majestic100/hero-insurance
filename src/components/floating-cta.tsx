"use client";

import { ArrowRightIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/** How far down (px) the user must scroll before the button shows. */
const SHOW_AFTER = 400;

/** sessionStorage key: the desktop card was closed in this visit. */
const DISMISSED_KEY = "floating-cta-dismissed";

function readDismissed(): boolean {
  try {
    return typeof window !== "undefined" && sessionStorage.getItem(DISMISSED_KEY) === "1";
  } catch {
    return false; // storage blocked (private mode): the card shows again
  }
}

/**
 * A small "Få tilbud" button fixed at the bottom of the screen (owner,
 * 2026-12-01, after saphe.com's floating button), so the form is one tap
 * away wherever the user is. It shows once the user has scrolled past the
 * top, hides again when the footer comes into view (so it never covers its
 * links), and is left out of the form itself.
 *
 * Phones get a centred pill. Computers get a small card in the bottom
 * right corner that can be closed for the rest of the visit (owner,
 * 2026-12-08). Not a chat and no "online" status: there is no one to
 * answer yet (see docs/huskeliste.md).
 */
export function FloatingCta() {
  const pathname = usePathname();
  const inForm = pathname === "/tilbud" || pathname.startsWith("/tilbud/");
  const [scrolled, setScrolled] = useState(false);
  const [footerInView, setFooterInView] = useState(false);
  // Read once on mount. Safe for hydration: the card is hidden until the
  // user scrolls, whatever this says.
  const [dismissed, setDismissed] = useState(readDismissed);

  useEffect(() => {
    if (inForm) return;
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
  }, [inForm, pathname]);

  if (inForm) return null;
  const visible = scrolled && !footerInView;
  const cardVisible = visible && !dismissed;

  const dismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem(DISMISSED_KEY, "1");
    } catch {
      // Storage blocked: closed for this page view only.
    }
  };

  return (
    <>
      {/* Phones: a centred pill. White with a blue ring, so it stands out on
          both the white and the blue sections. */}
      <div
        // Hidden: out of view, not clickable and not reachable by keyboard.
        inert={!visible}
        aria-hidden={!visible}
        className={`pointer-events-none fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex justify-center px-4 transition-all duration-300 ease-out motion-reduce:transition-none md:hidden ${
          visible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
        }`}
      >
        <Link
          href="/tilbud"
          className="pointer-events-auto inline-flex h-12 items-center gap-2 rounded-full border-2 border-primary bg-white px-6 font-semibold text-primary shadow-xl shadow-primary/30 transition-colors hover:bg-secondary focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          Få tilbud
          <ArrowRightIcon aria-hidden className="size-4" />
        </Link>
      </div>

      {/* Computers: a small card in the bottom right corner. */}
      <aside
        aria-label="Få tilbud"
        inert={!cardVisible}
        aria-hidden={!cardVisible}
        className={`fixed right-6 bottom-6 z-40 hidden w-80 rounded-2xl border bg-card p-5 shadow-2xl shadow-primary/20 transition-all duration-300 ease-out motion-reduce:transition-none md:block ${
          cardVisible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
        }`}
      >
        <button
          type="button"
          onClick={dismiss}
          aria-label="Luk"
          className="absolute top-3 right-3 flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-primary focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <XIcon aria-hidden className="size-4" />
        </button>
        <p className="pr-8 font-heading text-lg font-semibold text-primary">Få tilbud på dine forsikringer</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Én formular, op til 3 tilbud. Gratis og uforpligtende.
        </p>
        <Link
          href="/tilbud"
          className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary px-6 font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          Få tilbud
          <ArrowRightIcon aria-hidden className="size-4" />
        </Link>
      </aside>
    </>
  );
}
