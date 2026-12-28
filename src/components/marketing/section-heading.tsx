import { cn } from "@/lib/utils";

/**
 * True when a title has a word too long for the usual heading size on a
 * phone ("sommerhusforsikring"), so it needs a smaller one.
 */
export function hasLongWord(title: string): boolean {
  return title.split(/\s+/).some((word) => word.length > 18);
}

/**
 * The heading every marketing section starts with: the title, an optional
 * intro line and, on a few sections only, a small label above (the
 * "eyebrow"). At most one eyebrow per three sections (taste-skill), so they
 * mark the key sections instead of every one. One component so the sections
 * share a rhythm (owner, 2026-12-01: the page felt flat). Big headings use
 * line-height 1.15 (owner, 2026-12-03): at Tailwind's 1.0 to 1.1 the Danish
 * å and ø touched the descenders of the line above.
 */
export function SectionHeading({
  id,
  eyebrow,
  title,
  intro,
  inverse = false,
  align = "left",
  className,
}: {
  id?: string;
  eyebrow?: string;
  title: string;
  intro?: React.ReactNode;
  /** White text, for sections on the brand blue. */
  inverse?: boolean;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div className={cn("max-w-3xl", align === "center" && "mx-auto text-center", className)}>
      {eyebrow ? (
        <p
          className={cn(
            "mb-2 text-sm font-semibold tracking-[0.08em] uppercase",
            inverse ? "text-white/75" : "text-muted-foreground",
          )}
        >
          {eyebrow}
        </p>
      ) : null}
      <h2
        id={id}
        className={cn(
          "font-heading text-3xl leading-[1.15] font-semibold tracking-tight text-balance sm:text-4xl",
          hasLongWord(title) && "max-[389px]:text-2xl",
        )}
      >
        {title}
      </h2>
      {intro ? (
        <p className={cn("mt-3 text-lg", inverse ? "text-white/85" : "text-muted-foreground")}>{intro}</p>
      ) : null}
    </div>
  );
}
