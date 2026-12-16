"use client";

import type { Ref } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import type { MultiChoiceField } from "@/config/forms/types";
import { cn } from "@/lib/utils";
import { getOptionIcon } from "../option-icons";
import {
  describedBy,
  FieldDescription,
  FieldError,
  FieldLegend,
  type FieldIds,
} from "./field-parts";

type ChoiceCardsProps = {
  field: MultiChoiceField;
  ids: FieldIds;
  value: string[];
  onChange: (value: string[]) => void;
  onBlur: () => void;
  /** Attached to the first option, so the form can focus the field on error. */
  inputRef?: Ref<HTMLButtonElement>;
  error?: string;
};

/**
 * Multi-select as cards. "list" shows full-width rows (min. 56px); "grid"
 * shows small tiles with an icon, 3 per row on phones and 4 from the `sm`
 * breakpoint (min. 72px tall, well above the 44px tap target). Small on
 * purpose (owner, 2026-12-16): more types fit on one screen, which makes
 * it easier to pick several.
 */
export function ChoiceCards({
  field,
  ids,
  value,
  onChange,
  onBlur,
  inputRef,
  error,
}: ChoiceCardsProps) {
  const isGrid = field.layout === "grid";

  function toggle(optionValue: string, checked: boolean) {
    const next = checked
      ? [...value, optionValue]
      : value.filter((item) => item !== optionValue);
    // Keep config order, so the stored value does not depend on click order.
    onChange(
      field.options
        .map((option) => option.value)
        .filter((item) => next.includes(item)),
    );
  }

  return (
    <fieldset className="space-y-2" {...describedBy(field, ids, error)}>
      <FieldLegend field={field} />
      <FieldDescription field={field} ids={ids} />
      <div
        className={cn("grid", isGrid ? "grid-cols-3 gap-2 sm:grid-cols-4" : "gap-3")}
      >
        {field.options.map((option, index) => {
          const optionId = `${ids.input}-${option.value}`;
          const checked = value.includes(option.value);
          const Icon = getOptionIcon(option.icon);
          return (
            <label
              key={option.value}
              htmlFor={optionId}
              className={cn(
                "relative flex cursor-pointer rounded-lg border border-border-control bg-card transition-colors hover:border-muted-foreground has-[[data-state=checked]]:border-brand has-[[data-state=checked]]:bg-selected has-focus-visible:ring-2 has-focus-visible:ring-offset-2 has-focus-visible:ring-ring",
                isGrid
                  ? "min-h-18 flex-col items-center justify-center gap-1.5 px-1.5 pt-4 pb-2 text-center"
                  : "min-h-14 items-center gap-4 px-4 py-3",
              )}
            >
              <Checkbox
                ref={index === 0 ? inputRef : undefined}
                id={optionId}
                checked={checked}
                onCheckedChange={(state) => toggle(option.value, state === true)}
                onBlur={onBlur}
                aria-invalid={error ? true : undefined}
                className={cn(isGrid ? "absolute top-1.5 right-1.5" : "size-5")}
              />
              {Icon && (
                <Icon
                  aria-hidden
                  className="size-6 shrink-0 text-muted-foreground"
                />
              )}
              <span className={cn("grid gap-1", isGrid && "text-xs leading-tight sm:text-sm")}>
                <span className="font-medium">{option.label}</span>
                {option.description && (
                  <span className="text-sm text-muted-foreground">
                    {option.description}
                  </span>
                )}
              </span>
            </label>
          );
        })}
      </div>
      <FieldError ids={ids} error={error} />
    </fieldset>
  );
}
