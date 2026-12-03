import { cn } from "@/lib/utils";

/**
 * The heading every marketing section starts with: the title, an optional
 * intro line and, on a few sections only, a small label above (the
 * "eyebrow"). At most one eyebrow per three sections (taste-skill), so they
 * mark the key sections instead of every one. One component so the sections
 * share a rhythm (owner, 2026-12-01: the page felt flat).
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
            "mb-2 text-sm font-semibold tracking-wide uppercase",
            inverse ? "text-white/75" : "text-brand",
          )}
        >
          {eyebrow}
        </p>
      ) : null}
      <h2
        id={id}
        className="font-heading text-3xl font-semibold tracking-tight text-balance sm:text-4xl"
      >
        {title}
      </h2>
      {intro ? (
        <p className={cn("mt-3 text-lg", inverse ? "text-white/85" : "text-muted-foreground")}>{intro}</p>
      ) : null}
    </div>
  );
}
