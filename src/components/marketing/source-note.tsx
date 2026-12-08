import { KFST_REPORT } from "@/config/guides";

/** The source line under market facts on the guide pages. */
export function KfstSourceNote({ className }: { className?: string }) {
  return (
    <p className={className ?? "text-sm text-muted-foreground"}>
      Kilde: {KFST_REPORT.publisher},{" "}
      <a
        href={KFST_REPORT.href}
        target="_blank"
        rel="noopener noreferrer"
        className="underline underline-offset-4"
      >
        {KFST_REPORT.title}
      </a>{" "}
      ({KFST_REPORT.date}).
    </p>
  );
}
