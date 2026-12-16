import { Progress } from "@/components/ui/progress";

type StepProgressProps = {
  /** 0-based index of the current step. */
  index: number;
  total: number;
  /** How full the bar is, 0-100 (see src/lib/form/progress.ts). */
  value: number;
};

export function StepProgress({ index, total, value }: StepProgressProps) {
  // Only the steps after the choice are counted (Bil, Om dig: "af 2"), as in
  // the desktop column. On the choice itself the number is not known yet: it
  // grows with every type the user picks.
  const label = index === 0 ? "Vælg forsikringer" : `Trin ${index} af ${total - 1}`;
  return (
    <div className="space-y-2">
      <p className="text-sm text-muted-foreground">{label}</p>
      <Progress value={value} aria-label={label} />
    </div>
  );
}
