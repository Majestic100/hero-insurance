"use client";

import { useEffect, useState } from "react";

import { SAVINGS_EXAMPLES_KR, SAVINGS_MAX_KR } from "@/config/site";

const INTERVAL_MS = 2600;

const kr = (amount: number) => amount.toLocaleString("da-DK");

/**
 * "Spar op til <amount> kr. om året", where the amount changes every few
 * seconds through the documented savings (config/site.ts), underlined with
 * a hand-drawn stroke so it stands out in the headline (owner, 2026-12-14).
 *
 * Screen readers get one fixed sentence with the highest amount, not every
 * change. Visitors who prefer reduced motion see the first amount, still.
 * It pauses while the tab is hidden.
 */
export function RotatingSavings() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        setIndex((i) => (i + 1) % SAVINGS_EXAMPLES_KR.length);
      }
    }, INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <>
      <span className="sr-only">Spar op til {kr(SAVINGS_MAX_KR)} kr. om året</span>
      <span aria-hidden>
        Spar op til{" "}
        <span className="relative inline-block whitespace-nowrap">
          {/* tabular-nums keeps every amount the same width, so the line
              never jumps; the key restarts the entrance animation. */}
          <span
            key={index}
            className="inline-block tabular-nums animate-in fade-in slide-in-from-bottom-2 duration-500 motion-reduce:animate-none"
          >
            {kr(SAVINGS_EXAMPLES_KR[index])}
          </span>{" "}
          kr.
          {/* Decorative stroke under the amount, in the dark brand blue
              used for surfaces (not the link blue, so it never reads as a
              link). */}
          <svg
            viewBox="0 0 200 12"
            preserveAspectRatio="none"
            className="pointer-events-none absolute -bottom-[0.2em] left-0 h-[0.32em] w-full text-primary"
          >
            <path
              d="M3 9 C 55 3, 125 2, 197 6"
              fill="none"
              stroke="currentColor"
              strokeWidth="7"
              strokeLinecap="round"
            />
          </svg>
        </span>{" "}
        om året
      </span>
    </>
  );
}
