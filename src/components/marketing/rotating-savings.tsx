"use client";

import { useEffect, useRef, useState } from "react";

import { SAVINGS_EXAMPLES_KR, SAVINGS_MAX_KR } from "@/config/site";

/** How long each amount stays. */
const INTERVAL_MS = 3200;

const kr = (amount: number) => amount.toLocaleString("da-DK");

/**
 * "Spar op til <amount> kr. om året", where the amount changes every few
 * seconds through the documented savings (config/site.ts). The old amount
 * drifts up and blurs away while the new one rises from below and sharpens
 * (savings-in and savings-out in globals.css): a variation of the first
 * fade, chosen by the owner on 2026-12-14. Bold, with a hand-drawn
 * underline.
 *
 * Screen readers get one fixed sentence with the highest amount, not every
 * change. Visitors who prefer reduced motion see the first amount, still.
 * It pauses while the tab is hidden.
 */
export function RotatingSavings() {
  const [step, setStep] = useState(0);
  // The amount on its way out, drawn on top of the new one until its
  // animation ends.
  const [leaving, setLeaving] = useState<number | null>(null);
  const stepRef = useRef(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      setLeaving(stepRef.current);
      stepRef.current += 1;
      setStep(stepRef.current);
    }, INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, []);

  const amountAt = (s: number) => SAVINGS_EXAMPLES_KR[s % SAVINGS_EXAMPLES_KR.length];

  return (
    <>
      <span className="sr-only">Spar op til {kr(SAVINGS_MAX_KR)} kr. om året</span>
      <span aria-hidden>
        Spar op til{" "}
        <span className="relative inline-block font-bold whitespace-nowrap">
          {/* tabular-nums gives every amount the same width, so the
              headline never shifts. */}
          <span className="relative inline-block tabular-nums">
            <span key={step} className={step > 0 ? "savings-in inline-block" : "inline-block"}>
              {kr(amountAt(step))}
            </span>
            {leaving !== null && (
              <span
                key={`out-${leaving}`}
                className="savings-out absolute inset-0"
                onAnimationEnd={() => setLeaving(null)}
              >
                {kr(amountAt(leaving))}
              </span>
            )}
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
