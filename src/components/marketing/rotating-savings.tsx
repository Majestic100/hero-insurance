"use client";

import { useEffect, useRef } from "react";

import { SAVINGS_EXAMPLES_KR, SAVINGS_MAX_KR } from "@/config/site";

/** How long the count from one amount to the next takes. */
const COUNT_MS = 1200;
/** How long each amount then stays still, so it can be read. */
const HOLD_MS = 2200;

const kr = (amount: number) => amount.toLocaleString("da-DK");

/** Slow start, quick middle, soft landing: smooth both up and down. */
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/**
 * "Spar op til <amount> kr. om året". The amount counts up or down to the
 * next documented saving (config/site.ts), holds still for a moment, then
 * counts on (owner, 2026-12-14: counting, no fade or blur). Bold, with a
 * hand-drawn underline.
 *
 * The count writes straight to the DOM, so React does not re-render every
 * frame. Screen readers get one fixed sentence with the highest amount.
 * Visitors who prefer reduced motion see the first amount, still. It pauses
 * while the tab is hidden.
 */
export function RotatingSavings() {
  const amountRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = amountRef.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let index = 0;
    let frame = 0;
    let timer = 0;

    const countTo = (from: number, to: number) => {
      let start = 0;
      const tick = (now: number) => {
        if (!start) start = now;
        const t = Math.min(1, (now - start) / COUNT_MS);
        // Whole hundreds, like the amounts themselves, so the digits roll
        // instead of flickering.
        node.textContent = kr(Math.round((from + (to - from) * easeInOutCubic(t)) / 100) * 100);
        if (t < 1) frame = requestAnimationFrame(tick);
        else timer = window.setTimeout(next, HOLD_MS);
      };
      frame = requestAnimationFrame(tick);
    };

    const next = () => {
      if (document.visibilityState !== "visible") {
        timer = window.setTimeout(next, HOLD_MS);
        return;
      }
      const from = SAVINGS_EXAMPLES_KR[index];
      index = (index + 1) % SAVINGS_EXAMPLES_KR.length;
      countTo(from, SAVINGS_EXAMPLES_KR[index]);
    };

    timer = window.setTimeout(next, HOLD_MS);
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
            {kr(SAVINGS_EXAMPLES_KR[0])}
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
