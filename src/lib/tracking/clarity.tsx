"use client";

import { useEffect } from "react";

import { CLARITY_PROJECT_ID } from "./consent";
import { useConsent } from "./consent-context";

type Clarity = ((...args: unknown[]) => void) & { q?: unknown[][] };

declare global {
  interface Window {
    clarity?: Clarity;
  }
}

/** Microsoft's loader, written out: a queue until the tag has loaded. */
function loadClarity(projectId: string) {
  if (window.clarity) {
    return;
  }
  const clarity: Clarity = (...args: unknown[]) => {
    (clarity.q ??= []).push(args);
  };
  window.clarity = clarity;

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.clarity.ms/tag/${encodeURIComponent(projectId)}`;
  document.head.appendChild(script);
}

/**
 * Microsoft Clarity (heatmaps and session recordings). Loaded only when a
 * project id is configured (NEXT_PUBLIC_CLARITY_PROJECT_ID) and the user has
 * said yes to statistics. Clarity gets analytics storage only, never ad
 * storage, so it does not pass anything on to Microsoft Advertising.
 *
 * What people type is hidden from the recordings: the form and the receipt
 * carry data-clarity-mask, and the Clarity project must use "Strict"
 * masking as well (docs/huskeliste.md). Renders nothing.
 */
export function MicrosoftClarity() {
  const { consent } = useConsent();
  const allowed = Boolean(CLARITY_PROJECT_ID && consent?.statistics);
  const declined = consent !== undefined && !consent.statistics;

  useEffect(() => {
    if (allowed && CLARITY_PROJECT_ID) {
      loadClarity(CLARITY_PROJECT_ID);
      window.clarity?.("consentv2", { ad_Storage: "denied", analytics_Storage: "granted" });
    } else if (declined && window.clarity) {
      // Consent withdrawn after Clarity was loaded: stop and erase its cookies.
      window.clarity("consentv2", { ad_Storage: "denied", analytics_Storage: "denied" });
      window.clarity("consent", false);
    }
  }, [allowed, declined]);

  return null;
}

/**
 * A custom event in Clarity (e.g. "step_bil_viewed"), so recordings and
 * heatmaps can be filtered by how far the visitor came. Does nothing
 * without statistics consent (Clarity is then not loaded).
 */
export function clarityEvent(name: string) {
  try {
    if (CLARITY_PROJECT_ID && typeof window !== "undefined" && window.clarity) {
      window.clarity("event", name);
    }
  } catch {
    // Tracking must never break the page.
  }
}
