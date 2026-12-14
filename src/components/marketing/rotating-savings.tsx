"use client";

import { useEffect, useRef, useState } from "react";

import { SAVINGS_EXAMPLES_KR, SAVINGS_MAX_KR } from "@/config/site";

/** How long each amount stays, counting included. */
const INTERVAL_MS = 3200;
/** How long the count from one amount to the next takes. */
const COUNT_MS = 1100;

const kr = (amount: number) => amount.toLocaleString("da-DK");
const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;

/**
 * "Spar op til <amount> kr. om året", where the amount counts up or down,
 * like a meter, to the next documented saving every few seconds
 * (config/site.ts), underlined with a hand-drawn stroke so it stands out in
 * the headline (owner, 2026-12-14).
 *
 * Screen readers get one fixed sentence with the highest amount, not every
 * change. Visitors who prefer reduced motion see the first amount, still.
 * It pauses while the tab is hidden.
 */
export function RotatingSavings() {
  const [shown, setShown] = useState<number>(SAVINGS_EXAMPLES_KR[0]);
  const shownRef = useRef<number>(SAVINGS_EXAMPLES_KR[0]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let index = 0;
    let frame = 0;

    const countTo = (target: number) => {
      const from = shownRef.current;
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / COUNT_MS);
        const value = Math.round(from + (target - from) * easeOutCubic(t));
        shownRef.current = value;
        setShown(value);
        if (t < 1) frame = requestAnimationFrame(step);
      };
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(step);
    };

    const timer = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      index = (index + 1) % SAVINGS_EXAMPLES_KR.length;
      countTo(SAVINGS_EXAMPLES_KR[index]);
    }, INTERVAL_MS);

    return () => {
      window.clearInterval(timer);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <>
      <span className="sr-only">Spar op til {kr(SAVINGS_MAX_KR)} kr. om året</span>
      <span aria-hidden>
        Spar op til{" "}
        <span className="relative inline-block whitespace-nowrap">
          {/* tabular-nums gives every digit the same width, so the line
              never jumps while the amount counts. */}
          <span className="tabular-nums">{kr(shown)}</span> kr.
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
