"use client";

import { XIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";

import { ANNOUNCEMENT } from "@/config/site";

const storageKey = (id: string) => `announcement-closed:${id}`;
const CLOSED_EVENT = "announcement-closed";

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
    return localStorage.getItem(storageKey(ANNOUNCEMENT.id)) !== null;
  } catch {
    return false; // storage blocked (private mode): show the bar
  }
}

/**
 * A white bar above the header with a short message and a close button
 * (owner, 2026-12-01, after saphe.com). It scrolls away with the page,
 * stays closed once closed (per message id, in localStorage), and is left
 * out of the form so nothing distracts there.
 */
export function AnnouncementBar() {
  const pathname = usePathname();
  const inForm = pathname === "/tilbud" || pathname.startsWith("/tilbud/");
  // Closed earlier (localStorage; the server always renders it open).
  const storedClosed = useSyncExternalStore(subscribe, isStoredClosed, () => false);
  // Closed now, also when storage is blocked.
  const [closedNow, setClosedNow] = useState(false);

  const announcement = ANNOUNCEMENT;
  if (!announcement || storedClosed || closedNow || inForm) return null;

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
    <div role="region" aria-label="Besked" className="relative border-b bg-white text-foreground">
      <p className="mx-auto max-w-5xl px-12 py-3 text-center text-sm leading-snug">
        {announcement.text}{" "}
        {announcement.link && (
          <Link href={announcement.link.href} className="font-semibold whitespace-nowrap text-brand underline underline-offset-4 hover:text-primary">
            {announcement.link.label}
          </Link>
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
