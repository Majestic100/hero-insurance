"use client";

import { useEffect, useRef } from "react";

import { SAVINGS_EXAMPLES_KR, SAVINGS_MAX_KR } from "@/config/site";

/** How long each amount stays, the change included. */
const INTERVAL_MS = 3600;
/** How long the change from one amount to the next takes. */
const CHANGE_MS = 1400;
/** Strongest blur, in px, halfway through a change. */
const MAX_BLUR_PX = 3;

const kr = (amount: number) => amount.toLocaleString("da-DK");
/** Slow start, fast middle, slow end: the amount glides up or down. */
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/**
 * "Spar op til <amount> kr. om året", where the amount counts smoothly up or
 * down to the next documented saving every few seconds (config/site.ts),
 * blurring as it moves and sharpening as it lands, with a slight lift in the
 * direction it goes (owner, 2026-12-14). Bold, with a hand-drawn underline.
 *
 * The animation writes straight to the DOM in requestAnimationFrame, so
 * React does not re-render 60 times a second. Screen readers get one fixed
 * sentence with the highest amount, not every change. Visitors who prefer
 * reduced motion see the first amount, still. It pauses while the tab is
 * hidden.
 */
export function RotatingSavings() {
  const amountRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = amountRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let index = 0;
    let current: number = SAVINGS_EXAMPLES_KR[0];
    let frame = 0;

    const changeTo = (target: number) => {
      const from = current;
      const direction = Math.sign(target - from);
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / CHANGE_MS);
        // Blur and lift peak halfway, then clear as the amount lands.
        const motion = Math.sin(Math.PI * t);
        current = Math.round(from + (target - from) * easeInOutCubic(t));
        el.textContent = kr(current);
        el.style.filter = motion > 0.01 ? `blur(${(motion * MAX_BLUR_PX).toFixed(2)}px)` : "";
        el.style.transform = motion > 0.01 ? `translateY(${(-direction * motion * 0.06).toFixed(3)}em)` : "";
        el.style.opacity = String(1 - motion * 0.25);
        if (t < 1) frame = requestAnimationFrame(step);
      };
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(step);
    };

    const timer = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      index = (index + 1) % SAVINGS_EXAMPLES_KR.length;
      changeTo(SAVINGS_EXAMPLES_KR[index]);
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
        <span className="relative inline-block font-bold whitespace-nowrap">
          {/* tabular-nums gives every digit the same width, so the headline
              never shifts while the amount counts. */}
          <span ref={amountRef} className="inline-block tabular-nums will-change-[filter,transform]">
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
