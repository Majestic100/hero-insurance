"use client";

import { XIcon } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";

import { QuoteLink } from "@/components/quote-link";
import { hasPlateCheck } from "@/config/landing-pages";
import { ANNOUNCEMENT } from "@/config/site";
import { isLpPath } from "@/lib/lp/path";
import { isQuoteFreePath } from "@/lib/quote-free-pages";

const storageKey = (id: string) => `announcement-closed:${id}`;
const scrolledKey = (id: string) => `announcement-scrolled:${id}`;
const CLOSED_EVENT = "announcement-closed";
/** Tells the header that the page content moved up by `detail` px on its own. */
export const ANNOUNCEMENT_COLLAPSED_EVENT = "announcement-collapsed";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CLOSED_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CLOSED_EVENT, onChange);
  };
}

function isStoredClosed(): boolean {
  if (!ANNOUNCEMENT) return true;
  try {
    return (
      localStorage.getItem(storageKey(ANNOUNCEMENT.id)) !== null ||
      sessionStorage.getItem(scrolledKey(ANNOUNCEMENT.id)) !== null
    );
  } catch {
    return false; // storage blocked (private mode): show the bar
  }
}

/**
 * A white bar above the header with a short message and a close button
 * (owner, 2026-12-01, after saphe.com). It stays closed once closed (per
 * message id, in localStorage), and is left out of the form so nothing
 * distracts there. Once it has scrolled out of view it is gone for the rest
 * of the visit (sessionStorage) and does not come back when the visitor
 * scrolls up (owner, 2026-12-13). The page is moved up by the bar's height
 * in the same frame, so nothing on screen jumps.
 */
export function AnnouncementBar() {
  const pathname = usePathname();
  // Not in the form, and not on the car pages (/bilforsikring, /elbilforsikring), where the
  // plate check should be the first thing a visitor from an ad sees, and not on the pages
  // without any link to the form.
  const hiddenHere =
    pathname === "/tilbud" ||
    pathname.startsWith("/tilbud/") ||
    hasPlateCheck(pathname) ||
    isLpPath(pathname) ||
    isQuoteFreePath(pathname);
  // Closed earlier (localStorage; the server always renders it open).
  const storedClosed = useSyncExternalStore(subscribe, isStoredClosed, () => false);
  // Closed now, also when storage is blocked.
  const [closedNow, setClosedNow] = useState(false);
  // Scrolled out of view: the height to take off the scroll position.
  const [scrolledAway, setScrolledAway] = useState<{ height: number; y: number } | null>(null);
  const bar = useRef<HTMLDivElement>(null);

  const announcement = ANNOUNCEMENT;
  const visible = Boolean(announcement) && !storedClosed && !closedNow && !hiddenHere && !scrolledAway;

  useEffect(() => {
    if (!visible || !announcement) return;
    const onScroll = () => {
      const height = bar.current?.offsetHeight ?? 0;
      if (!height || window.scrollY < height) return;
      try {
        sessionStorage.setItem(scrolledKey(announcement.id), "1");
      } catch {
        // Storage blocked: gone for this page view only.
      }
      setScrolledAway({ height, y: window.scrollY });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [visible, announcement]);

  // The bar is gone from the page: move up by its height before paint, so
  // what the visitor is reading stays put (an absolute target, so browser
  // scroll anchoring cannot double it), and tell the header it was not the
  // visitor scrolling up.
  useLayoutEffect(() => {
    if (!scrolledAway) return;
    window.scrollTo({ top: Math.max(0, scrolledAway.y - scrolledAway.height), behavior: "instant" });
    window.dispatchEvent(new CustomEvent(ANNOUNCEMENT_COLLAPSED_EVENT));
  }, [scrolledAway]);

  if (!visible || !announcement) return null;

  const close = () => {
    setClosedNow(true);
    try {
      localStorage.setItem(storageKey(announcement.id), "1");
      window.dispatchEvent(new Event(CLOSED_EVENT));
    } catch {
      // Storage blocked: closed for this page view only.
    }
  };

  return (
    <div ref={bar} role="region" aria-label="Besked" className="relative border-b bg-white text-foreground">
      {/* As wide as the bar, so the message is one line from tablet up (owner, 2026-12-26). */}
      <p className="max-w-none px-12 py-3 text-center text-sm">
        {announcement.text}{" "}
        {announcement.link && (
          <QuoteLink href={announcement.link.href} className="font-semibold whitespace-nowrap text-brand underline underline-offset-4 hover:text-primary">
            {announcement.link.label}
          </QuoteLink>
        )}
      </p>
      <button
        type="button"
        onClick={close}
        aria-label="Luk besked"
        className="absolute top-1/2 right-1 flex size-11 -translate-y-1/2 items-center justify-center rounded-full hover:bg-primary/5 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-ring focus-visible:outline-none sm:right-3"
      >
        <XIcon aria-hidden className="size-5" />
      </button>
    </div>
  );
}
