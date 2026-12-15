"use client";

import { useId } from "react";
import { Controller, get, useFormState, useWatch, type Control } from "react-hook-form";

import type {
  AddressValue,
  FieldConfig,
  StepConfig,
} from "@/config/forms/types";
import type { FormValues } from "@/lib/form/step-sequence";
import { AddressInput } from "./fields/address-input";
import { ChoiceCards } from "./fields/choice-cards";
import { ChoiceTextInput } from "./fields/choice-text-input";
import { ConsentCheckbox } from "./fields/consent-checkbox";
import { fieldIds } from "./fields/field-parts";
import { NumberInput } from "./fields/number-input";
import { SelectInput } from "./fields/select-input";
import { SingleChoiceCards } from "./fields/single-choice-cards";
import { TextInput } from "./fields/text-input";

/** Path of a field in the form values; insurance fields are namespaced. */
export function fieldPath(step: StepConfig, field: FieldConfig): string {
  return step.insuranceType ? `${step.insuranceType}.${field.name}` : field.name;
}

type FieldRendererProps = {
  step: StepConfig;
  field: FieldConfig;
  control: Control<FormValues>;
  /** A field's register lookup answered (see `hideIfLookupFound`). */
  onLookupResult?: (field: FieldConfig, value: string, found: boolean) => void;
};

/** Renders one configured field. Add a case here for each new field type. */
export function FieldRenderer({ step, field, control, onLookupResult }: FieldRendererProps) {
  const name = fieldPath(step, field);
  const ids = fieldIds(useId());
  const { errors } = useFormState({ control, name });
  // The value a dependent list follows (car model by make); unused otherwise.
  const dependsOn =
    field.type === "text" && field.choices
      ? step.insuranceType
        ? `${step.insuranceType}.${field.choices.dependsOn}`
        : field.choices.dependsOn
      : name;
  const dependsOnValue = useWatch({ control, name: dependsOn }) as unknown;
  const error = (get(errors, name) as { message?: string } | undefined)
    ?.message;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: input }) => {
        const shared = {
          ids,
          onBlur: input.onBlur,
          inputRef: input.ref,
          error,
        };
        switch (field.type) {
          case "multi-choice":
            return (
              <ChoiceCards
                {...shared}
                field={field}
                value={(input.value as string[] | undefined) ?? []}
                onChange={input.onChange}
              />
            );
          case "single-choice":
            return (
              <SingleChoiceCards
                {...shared}
                field={field}
                value={input.value as string | undefined}
                onChange={input.onChange}
              />
            );
          case "select":
            return (
              <SelectInput
                {...shared}
                field={field}
                value={input.value as string | undefined}
                onChange={input.onChange}
              />
            );
          case "text":
            if (field.choices) {
              return (
                <ChoiceTextInput
                  {...shared}
                  onLookupResult={(value, found) => onLookupResult?.(field, value, found)}
                  field={{ ...field, choices: field.choices }}
                  dependsOnValue={typeof dependsOnValue === "string" ? dependsOnValue : undefined}
                  value={input.value as string | undefined}
                  onChange={input.onChange}
                />
              );
            }
            return (
              <TextInput
                {...shared}
                onLookupResult={(value, found) => onLookupResult?.(field, value, found)}
                field={field}
                value={input.value as string | undefined}
                onChange={input.onChange}
              />
            );
          case "address":
            return (
              <AddressInput
                {...shared}
                field={field}
                value={input.value as AddressValue | undefined}
                onChange={input.onChange}
              />
            );
          case "consent":
            return (
              <ConsentCheckbox
                {...shared}
                field={field}
                value={input.value as boolean | undefined}
                onChange={input.onChange}
              />
            );
          case "number":
          case "year":
            return (
              <NumberInput
                {...shared}
                field={field}
                value={input.value as number | undefined}
                onChange={input.onChange}
              />
            );
        }
      }}
    />
  );
}
