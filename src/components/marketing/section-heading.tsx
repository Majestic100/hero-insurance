import { cn } from "@/lib/utils";

/**
 * The heading every marketing section starts with: a small label above
 * (the "eyebrow"), the title and an optional intro line. One component so
 * the sections share a rhythm (owner, 2026-12-01: the page felt flat).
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
  eyebrow: string;
  title: string;
  intro?: React.ReactNode;
  /** White text, for sections on the brand blue. */
  inverse?: boolean;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div className={cn("max-w-3xl", align === "center" && "mx-auto text-center", className)}>
      <p
        className={cn(
          "text-sm font-semibold tracking-wide uppercase",
          inverse ? "text-white/75" : "text-brand",
        )}
      >
        {eyebrow}
      </p>
      <h2
        id={id}
        className="mt-2 font-heading text-3xl font-semibold tracking-tight text-balance sm:text-4xl"
      >
        {title}
      </h2>
      {intro ? (
        <p className={cn("mt-3 text-lg", inverse ? "text-white/85" : "text-muted-foreground")}>{intro}</p>
      ) : null}
    </div>
  );
}
