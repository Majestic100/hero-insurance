"use client";

import { useEffect, useRef } from "react";

import { SAVINGS_COUNT_FROM_KR, SAVINGS_MAX_KR } from "@/config/site";

/** Wait before counting, so the eye has landed on the headline. */
const DELAY_MS = 300;
/** How long the count takes. */
const DURATION_MS = 1600;

const kr = (amount: number) => amount.toLocaleString("da-DK");

/** Fast at first, then slows down softly into the final amount. */
const easeOutQuart = (t: number) => 1 - (1 - t) ** 4;

/**
 * "Spar op til <amount> kr. om året". The amount counts up once from
 * SAVINGS_COUNT_FROM_KR to the highest documented saving and then stays
 * still (owner, 2026-12-14: no fade, best practice). A number that moves
 * once draws the eye; a number that keeps changing in a headline cannot be
 * read and is a WCAG 2.2.2 problem. Bold, with a hand-drawn underline.
 *
 * The count writes straight to the DOM, so React does not re-render every
 * frame. Screen readers get one fixed sentence. Visitors who prefer reduced
 * motion see the final amount at once.
 */
export function RotatingSavings() {
  const amountRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = amountRef.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      node.textContent = kr(SAVINGS_MAX_KR);
      return;
    }
    let frame = 0;
    let start = 0;
    const tick = (now: number) => {
      if (!start) start = now;
      const t = Math.min(1, (now - start) / DURATION_MS);
      const value =
        SAVINGS_COUNT_FROM_KR + (SAVINGS_MAX_KR - SAVINGS_COUNT_FROM_KR) * easeOutQuart(t);
      // Round to whole hundreds, like the final amount, so the digits roll
      // instead of flickering.
      node.textContent = kr(t < 1 ? Math.round(value / 100) * 100 : SAVINGS_MAX_KR);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    const timer = window.setTimeout(() => {
      frame = requestAnimationFrame(tick);
    }, DELAY_MS);
    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <>
      <span className="sr-only">Spar op til {kr(SAVINGS_MAX_KR)} kr. om året</span>
      <span aria-hidden>
        Spar op til{" "}
        <span className="relative inline-block font-bold whitespace-nowrap">
          {/* tabular-nums gives every digit the same width, so the headline
              never shifts while counting. */}
          <span ref={amountRef} className="tabular-nums">
            {kr(SAVINGS_COUNT_FROM_KR)}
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
