"use client";

import { CheckIcon, ChevronDownIcon } from "lucide-react";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type Ref } from "react";

import { Input } from "@/components/ui/input";
import type { TextField } from "@/config/forms/types";
import { cn } from "@/lib/utils";
import {
  describedBy,
  FieldDescription,
  FieldError,
  FieldLabel,
  type FieldIds,
} from "./field-parts";
import { TextInput } from "./text-input";

type ChoiceTextInputProps = {
  field: TextField & { choices: NonNullable<TextField["choices"]> };
  /** Value of the field the list depends on (e.g. the make). */
  dependsOnValue: string | undefined;
  ids: FieldIds;
  value: string | undefined;
  onChange: (value: string) => void;
  onBlur: () => void;
  inputRef?: Ref<HTMLInputElement>;
  error?: string;
  onLookupResult?: (value: string, found: boolean) => void;
};

const sameText = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/**
 * A searchable dropdown for a text field whose options depend on another
 * field (car model by make). The last option, e.g. "Anden model", turns it
 * into a free text field. Without a list for the other field's value it is
 * a plain text field. The stored value is always the text.
 */
export function ChoiceTextInput(props: ChoiceTextInputProps) {
  const { field, dependsOnValue, value, onChange } = props;
  const options = dependsOnValue ? field.choices.options[dependsOnValue] : undefined;

  const [other, setOther] = useState(
    () => Boolean(value) && !(options ?? []).some((option) => sameText(option, value ?? "")),
  );

  // A new make: the model chosen for the old one no longer applies.
  const previous = useRef(dependsOnValue);
  useEffect(() => {
    if (previous.current === dependsOnValue) return;
    previous.current = dependsOnValue;
    setOther(false);
    if (value && !(options ?? []).some((option) => sameText(option, value))) {
      onChange("");
    }
  }, [dependsOnValue, options, value, onChange]);

  if (!options) {
    return <TextInput {...props} />;
  }
  if (other) {
    return (
      <div className="space-y-2">
        <TextInput
          {...props}
          field={{ ...field, placeholder: "Skriv modellen" }}
        />
        <button
          type="button"
          className="text-sm font-medium text-brand underline underline-offset-4 hover:text-cta-hover"
          onClick={() => {
            setOther(false);
            onChange("");
          }}
        >
          Vælg fra listen
        </button>
      </div>
    );
  }
  return (
    <ChoiceList
      {...props}
      options={options}
      onOther={() => {
        setOther(true);
        onChange("");
      }}
    />
  );
}

function ChoiceList({
  field,
  ids,
  value,
  onChange,
  onBlur,
  inputRef,
  error,
  options,
  onOther,
}: ChoiceTextInputProps & { options: readonly string[]; onOther: () => void }) {
  const listId = useId();
  const [query, setQuery] = useState(value ?? "");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  // Typing filters; with the chosen value shown, the whole list is offered.
  const filtered =
    query && !sameText(query, value ?? "")
      ? options.filter((option) => option.toLowerCase().includes(query.trim().toLowerCase()))
      : options;
  const items = [...filtered, field.choices.otherLabel];

  function choose(index: number) {
    const item = items[index];
    setOpen(false);
    if (index === items.length - 1) {
      onOther();
      return;
    }
    setQuery(item);
    onChange(item);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActive((index) => Math.min(index + 1, items.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter" && open) {
      // Picks the option instead of submitting the step.
      event.preventDefault();
      choose(active);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  }

  function onInputBlur() {
    setOpen(false);
    const match = options.find((option) => sameText(option, query));
    if (match) {
      setQuery(match);
      onChange(match);
    } else if (!query.trim()) {
      onChange("");
    } else {
      // Not on the list: back to the last choice (or empty).
      setQuery(value ?? "");
    }
    onBlur();
  }

  return (
    <div className="space-y-2">
      <FieldLabel field={field} ids={ids} />
      <FieldDescription field={field} ids={ids} />
      <div className="relative">
        <Input
          ref={inputRef}
          id={ids.input}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open ? `${listId}-${active}` : undefined}
          autoComplete="off"
          value={query}
          placeholder={field.placeholder}
          maxLength={field.maxLength ?? 100}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onBlur={onInputBlur}
          onKeyDown={onKeyDown}
          className="h-11 pr-10 text-base md:text-base"
          {...describedBy(field, ids, error)}
        />
        <ChevronDownIcon
          aria-hidden
          className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
        />
        {open && (
          <ul
            id={listId}
            role="listbox"
            aria-label={field.label}
            className="absolute z-20 mt-1 max-h-64 w-full overflow-y-auto rounded-md border bg-card py-1 shadow-lg"
          >
            {items.map((item, index) => {
              const isOther = index === items.length - 1;
              const selected = !isOther && item === value;
              return (
                <li
                  key={item}
                  id={`${listId}-${index}`}
                  role="option"
                  aria-selected={selected}
                  // Keeps the focus in the input, so the blur does not close
                  // the list before the click lands.
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => choose(index)}
                  onMouseMove={() => setActive(index)}
                  className={cn(
                    "flex min-h-11 cursor-pointer items-center justify-between gap-2 px-3 text-base",
                    index === active && "bg-accent",
                    isOther && "border-t font-medium text-brand",
                  )}
                >
                  {item}
                  {selected && <CheckIcon aria-hidden className="size-4 text-brand" />}
                </li>
              );
            })}
          </ul>
        )}
      </div>
      <FieldError ids={ids} error={error} />
    </div>
  );
}
