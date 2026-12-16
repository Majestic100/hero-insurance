import { SAVINGS_UP_TO_KR } from "@/config/site";

/**
 * "Spar op til 3.300 kr. om året" in the homepage headline: one fixed,
 * documented amount (owner, 2026-12-15, replacing the counting amounts),
 * bold with a hand-drawn underline.
 */
export function SavingsHeadline() {
  return (
    <>
      Spar op til{" "}
      <span className="relative inline-block font-semibold whitespace-nowrap">
        {SAVINGS_UP_TO_KR.toLocaleString("da-DK")} kr.
        {/* Decorative stroke under the amount, in the dark brand blue used
            for surfaces (not the link blue, so it never reads as a link). */}
        <svg
          aria-hidden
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
    </>
  );
}
