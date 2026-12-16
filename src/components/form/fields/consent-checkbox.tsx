"use client";

import { CheckIcon } from "lucide-react";
import Link from "next/link";
import type { Ref } from "react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { ConsentField } from "@/config/forms/types";
import { describedBy, FieldError, type FieldIds } from "./field-parts";

type ConsentCheckboxProps = {
  field: ConsentField;
  ids: FieldIds;
  value: boolean | undefined;
  onChange: (value: boolean) => void;
  onBlur: () => void;
  inputRef?: Ref<HTMLButtonElement>;
  error?: string;
};

/**
 * A consent next to a checkbox. With `shortText`, the card shows the short
 * version and the full text opens in a dialog, from where the user can also
 * give the consent. Without it, the full text is shown in the card.
 */
export function ConsentCheckbox({
  field,
  ids,
  value,
  onChange,
  onBlur,
  inputRef,
  error,
}: ConsentCheckboxProps) {
  const [open, setOpen] = useState(false);
  const short = field.shortText;

  return (
    <div className="space-y-2">
      <div className="flex gap-3 rounded-lg border border-border-control bg-card p-4 transition-colors hover:border-muted-foreground has-[[data-state=checked]]:border-brand has-[[data-state=checked]]:bg-selected has-focus-visible:ring-2 has-focus-visible:ring-offset-2 has-focus-visible:ring-ring">
        <Checkbox
          ref={inputRef}
          id={ids.input}
          checked={value === true}
          onCheckedChange={(state) => onChange(state === true)}
          onBlur={onBlur}
          className={short ? "mt-0.5 size-6" : "mt-0.5 size-5"}
          {...describedBy(field, ids, error)}
        />
        <div className="min-w-0 flex-1 space-y-1 text-sm leading-relaxed">
          <label htmlFor={ids.input} className="block cursor-pointer">
            <span className="sr-only">{field.label}: </span>
            {short ? <span className="text-base font-semibold">{short}</span> : field.text}
            {field.optional && <span className="text-muted-foreground"> (valgfri)</span>}
          </label>
          {short ? (
            <>
              <p className="flex items-center gap-2 text-muted-foreground">
                <CheckIcon aria-hidden className="size-4 shrink-0 text-foreground" />
                Dit samtykke kan altid trækkes tilbage.
              </p>
              <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                  <button
                    type="button"
                    className="inline-flex min-h-11 items-center font-medium text-brand underline underline-offset-4"
                  >
                    Læs samtykket
                  </button>
                </DialogTrigger>
                <DialogContent className="flex max-h-[85dvh] flex-col gap-0 overflow-hidden p-0">
                  <div className="space-y-4 overflow-y-auto p-6 pb-4">
                    <DialogHeader className="text-left">
                      <DialogTitle className="pr-8 font-heading text-xl leading-tight text-foreground">
                        {field.label}
                      </DialogTitle>
                      <DialogDescription className="text-[0.95rem] leading-relaxed text-foreground">
                        {field.text}
                      </DialogDescription>
                    </DialogHeader>
                    {field.link && (
                      <Link
                        href={field.link.href}
                        target="_blank"
                        className="inline-flex min-h-11 items-center text-sm font-medium text-brand underline underline-offset-4"
                      >
                        {field.link.label}
                      </Link>
                    )}
                  </div>
                  <DialogFooter className="border-t bg-muted/50 p-4">
                    <DialogClose asChild>
                      <Button variant="outline" size="lg">
                        Luk
                      </Button>
                    </DialogClose>
                    <Button
                      size="lg"
                      className="bg-cta text-cta-foreground hover:bg-cta-hover active:bg-cta-pressed"
                      onClick={() => {
                        onChange(true);
                        setOpen(false);
                      }}
                    >
                      Jeg giver samtykke
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </>
          ) : (
            field.link && (
              <Link
                href={field.link.href}
                target="_blank"
                className="inline-block min-h-6 underline underline-offset-4"
              >
                {field.link.label}
              </Link>
            )
          )}
        </div>
      </div>
      <FieldError ids={ids} error={error} />
    </div>
  );
}
