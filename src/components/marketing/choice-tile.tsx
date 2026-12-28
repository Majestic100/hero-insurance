import { CheckIcon } from "lucide-react";
import type { ComponentProps } from "react";

/** A large tick box or radio button with its label, for the tools in the guides. */
export function ChoiceTile({
  label,
  type,
  ...props
}: { label: string; type: "checkbox" | "radio" } & Omit<ComponentProps<"input">, "type" | "className">) {
  return (
    <label className="group flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-border-control bg-card px-4 py-2.5 leading-tight font-medium transition-colors select-none hover:border-brand hover:bg-accent has-checked:border-brand has-checked:bg-selected has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-offset-2">
      <input type={type} className="sr-only" {...props} />
      <span
        aria-hidden
        className={`flex size-5 shrink-0 items-center justify-center border border-border-control bg-background text-transparent group-has-checked:border-brand group-has-checked:bg-brand group-has-checked:text-white ${type === "radio" ? "rounded-full" : "rounded"}`}
      >
        <CheckIcon className="size-3.5" strokeWidth={3} />
      </span>
      {label}
    </label>
  );
}
