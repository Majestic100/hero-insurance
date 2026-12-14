"use client";

import NumberFlow from "@number-flow/react";
import { useEffect, useState } from "react";

import { SAVINGS_EXAMPLES_KR, SAVINGS_MAX_KR } from "@/config/site";

/** How long each amount stays, the roll included. */
const INTERVAL_MS = 3400;

/**
 * "Spar op til <amount> kr. om året", where the amount rolls to the next
 * documented saving every few seconds (config/site.ts), digit by digit like
 * an odometer, with NumberFlow's spring easing (owner, 2026-12-14: soft and
 * animated, not a fade). Each digit spins up or down in the direction the
 * amount moves, and only the digits that change move. The amount is bolder
 * than the rest of the headline and underlined with a hand-drawn stroke.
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
      <span className="sr-only">
        Spar op til {SAVINGS_MAX_KR.toLocaleString("da-DK")} kr. om året
      </span>
      <span aria-hidden>
        Spar op til{" "}
        <span className="relative inline-block font-bold whitespace-nowrap">
          {/* tabular-nums gives every digit the same width, so the
              headline never shifts while the digits roll. */}
          <NumberFlow
            value={SAVINGS_EXAMPLES_KR[index]}
            locales="da-DK"
            className="tabular-nums"
            // NumberFlow pads the number by the mask height above and below
            // (0.25em by default), which made the headline's first line
            // taller. 0.075em keeps the number within the 1.15 line height.
            style={{ "--number-flow-mask-height": "0.075em" } as React.CSSProperties}
            spinTiming={{ duration: 1100, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }}
            opacityTiming={{ duration: 450, easing: "ease-out" }}
          />{" "}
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
