import type { Source } from "@/config/article";

/** "Kilder: ..." under a page's own text, each a link to the source. */
export function SourceList({ sources, className }: { sources: readonly Source[]; className?: string }) {
  return (
    <p className={className ?? "text-sm text-muted-foreground"}>
      Kilder:{" "}
      {sources.map((source, index) => (
        <span key={source.href}>
          {index > 0 && "; "}
          <a href={source.href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
            {source.label}
          </a>
        </span>
      ))}
      .
    </p>
  );
}
