"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useSearchParams } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { ChevronDownIcon, CircleAlertIcon, ShieldCheckIcon } from "lucide-react";
import { useForm, useWatch, type Control, type Resolver } from "react-hook-form";

import { INSURANCE_SELECTION_FIELD } from "@/config/forms";
import {
  INSURANCE_TYPE_INFO,
  insuranceTypeFromSlug,
  type InsuranceType,
} from "@/config/forms/insurance-types";
import type { AutofillGroup, FieldConfig, FormConfig, StepConfig } from "@/config/forms/types";
import { sameValue } from "@/lib/form/autofill";
import { draftableValues, linkStartsNewRequest, loadDraft, personOnly, saveDraft } from "@/lib/form/draft";
import { forgetPlateForForm, readPlateForForm } from "@/lib/form/plate-prefill";
import { forgetPriceForForm, readPriceForForm } from "@/lib/form/price-prefill";
import {
  getVisibleFields,
  lookupFoundKey,
  normalizeLookupValue,
  stepValues,
} from "@/lib/form/visibility";
import {
  getActiveSteps,
  getSelectedTypes,
  type FormValues,
} from "@/lib/form/step-sequence";
import {
  buildDefaultValues,
  buildStepSchema,
  findFirstInvalidStep,
} from "@/lib/schemas/build-schema";
import { progressPercent } from "@/lib/form/progress";
import { cn } from "@/lib/utils";
import {
  PRESELECT_PARAM,
  SKIP_SELECTION_STEP,
  STEP_PARAM,
} from "@/lib/form/url-params";
import { AutofillSummary } from "./autofill-summary";
import { CrossSell } from "./cross-sell";
import { FieldRenderer, fieldPath } from "./field-renderer";
import { FormSidebar } from "./form-sidebar";
import { SavingsBanner } from "./savings-banner";
import { StepNavigation } from "./step-navigation";
import { MobileFormBar } from "./mobile-form-bar";
import { StepProgress } from "./step-progress";
import { useAutofill } from "./use-autofill";


function getInitialValues(
  config: FormConfig,
  preselect: string[],
): FormValues {
  const draft = loadDraft(config.version);
  const preselected = preselect
    .flatMap((value) => value.split(","))
    .map(insuranceTypeFromSlug)
    .filter((type): type is InsuranceType => type !== undefined);
  // A link for other types than the draft's starts a new request: only the
  // person's name, phone and e-mail carry over, never an address, a home or
  // a vehicle from the earlier visit (owner, 2026-12-17). Unknown values in
  // the link are ignored and leave the draft as it is.
  const values: FormValues = {
    ...buildDefaultValues(config),
    ...(draft && linkStartsNewRequest(draft, preselected) ? personOnly(draft) : draft),
  };
  // The link's types replace the ones from an earlier visit (owner,
  // 2026-12-15): ?forsikring=bil never brings back a forgotten "Hus". The
  // draft's answers stay, so a type chosen again is still filled in.
  if (preselected.length > 0) {
    values[INSURANCE_SELECTION_FIELD] = getSelectedTypes({
      [INSURANCE_SELECTION_FIELD]: preselected,
    });
  }
  // A plate checked on the car landing page (/bilforsikring): fill it in, so the
  // car step opens with the vehicle already found.
  const plate = readPlateForForm();
  if (plate && getSelectedTypes(values).includes("car")) {
    const car = (values.car ?? {}) as Record<string, unknown>;
    values.car = { ...car, hasLicensePlate: "yes", licensePlate: plate };
  }
  // The current price from the price check on the homepage.
  const priced = readPriceForForm();
  if (priced && getSelectedTypes(values).includes(priced.type)) {
    const answers = (values[priced.type] ?? {}) as Record<string, unknown>;
    values[priced.type] = { ...answers, currentMonthlyPrice: priced.price };
  }
  return values;
}

const subscribeNothing = () => () => {};

/** False on the server and during hydration, true once in the browser. */
function useIsClient() {
  return useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false,
  );
}

/**
 * The multi-step form, rendered entirely from the form config. Each step is
 * validated with its generated zod schema before the user can move on.
 *
 * It renders only in the browser: the initial values come from the
 * sessionStorage draft, which the server cannot see, so server-rendering
 * the form would cause a hydration mismatch.
 *
 * Uses useSearchParams, so it must be rendered inside <Suspense>.
 */
type FormWizardProps = {
  config: FormConfig;
  /**
   * Called when the last step is submitted and valid, with all form values.
   * The receiver must validate them again (the server always does).
   * Returns a Danish error message to show, or undefined on success.
   */
  onComplete?: (values: FormValues) => Promise<string | undefined>;
  /**
   * Called whenever a step is shown (also the first), with its id and its
   * 1-based number. Pass a stable function (e.g. a module-level one).
   */
  onStepChange?: (stepId: string, stepNumber: number) => void;
  /** A step (not the last) was passed with valid answers. */
  onStepComplete?: (stepId: string) => void;
};

export function FormWizard(props: FormWizardProps) {
  const isClient = useIsClient();
  return isClient ? <WizardForm {...props} /> : <FormWizardSkeleton />;
}

function WizardForm({ config, onComplete, onStepChange, onStepComplete }: FormWizardProps) {
  const searchParams = useSearchParams();
  const [defaultValues] = useState(() =>
    getInitialValues(config, searchParams.getAll(PRESELECT_PARAM)),
  );

  // The resolver validates only the current step. It reads the step from a
  // ref, because react-hook-form keeps the resolver from the first render.
  const stepRef = useRef<StepConfig>(config.steps[0]);
  const resolver = useCallback<Resolver<FormValues>>(
    (values, context, options) =>
      (
        zodResolver(
          buildStepSchema(stepRef.current, values),
        ) as unknown as Resolver<FormValues>
      )(values, context, options),
    [],
  );

  const form = useForm<FormValues>({ defaultValues, resolver });

  // The plate from /bilforsikring is used once (see getInitialValues).
  useEffect(() => {
    forgetPlateForForm();
    forgetPriceForForm();
  }, []);
  const values = useWatch({ control: form.control }) as FormValues;

  const selected = getSelectedTypes(values);
  // Types added from a suggestion on an insurance step come after it.
  const [addedLater, setAddedLater] = useState<InsuranceType[]>([]);
  const steps = getActiveSteps(config, selected, addedLater);

  // The requested step, unless an earlier step is invalid (deep link,
  // reload, or browser forward): then the first invalid step is shown.
  const requestedId = searchParams.get(STEP_PARAM);
  // SKIP_SELECTION_STEP (homepage picker) means the step after the
  // selection; with nothing selected the check below falls back to it.
  // A link with ?forsikring=... and no step (landing pages, ads) has made
  // the choice too, so it also starts on the first insurance step.
  const skipSelection =
    requestedId === SKIP_SELECTION_STEP ||
    (!requestedId && searchParams.has(PRESELECT_PARAM));
  const requestedIndex =
    skipSelection
      ? Math.min(1, steps.length - 1)
      : Math.max(0, steps.findIndex((step) => step.id === requestedId));
  const firstInvalid = findFirstInvalidStep(
    steps.slice(0, requestedIndex),
    values,
  );
  const index = firstInvalid === -1 ? requestedIndex : firstInvalid;
  const step = steps[index];
  const isLast = index === steps.length - 1;
  // Locks the main button until the step's required fields are filled in.
  const stepComplete = buildStepSchema(step, values).safeParse(values).success;

  useEffect(() => {
    stepRef.current = step;
  }, [step]);

  const visibleFields = getVisibleFields(step, values);
  const autofilled = useAutofill(step, visibleFields, values, form);
  // Autofilled fields (BBR, the address from an earlier step) show as a
  // summary box until the user opens them ("Ret boligoplysninger").
  const [openGroups, setOpenGroups] = useState<string[]>([]);
  const ownValues = stepValues(step, values);
  const isAutofilled = (field: FieldConfig) => {
    const path = fieldPath(step, field);
    return path in autofilled && sameValue(ownValues[field.name], autofilled[path]);
  };
  const isCollapsed = (field: FieldConfig) => {
    const group = field.autofillGroup;
    if (!group || openGroups.includes(`${step.id}:${group.id}`)) return false;
    if (group.whole) {
      return visibleFields
        .filter((other) => other.autofillGroup?.id === group.id)
        .every(isAutofilled);
    }
    return isAutofilled(field);
  };
  // Street, postal code and city follow "Din adresse" and are only shown
  // when it cannot be split, after the user has picked or left the field.
  const { touchedFields } = form.formState;
  const showFallback = (field: FieldConfig) => {
    const name = field.fallbackFor;
    if (!name) return true;
    const address = ownValues[name] as { text?: unknown; id?: unknown } | undefined;
    if (typeof address?.text !== "string" || !address.text.trim()) return false;
    const touched = (step.insuranceType
      ? (touchedFields[step.insuranceType] as Record<string, unknown> | undefined)?.[name]
      : touchedFields[name]) as boolean | undefined;
    if (!address.id && !touched) return false;
    return visibleFields.some(
      (other) => other.fallbackFor === name && !other.optional && !isAutofilled(other),
    );
  };
  // A register lookup (license plate) tells the form what it found, so
  // fields the register answers (make, model) can be hidden.
  const onLookupResult = (field: FieldConfig, value: string, found: boolean) => {
    const prefix = step.insuranceType ? `${step.insuranceType}.` : "";
    form.setValue(`${prefix}${lookupFoundKey(field.name)}`, found ? normalizeLookupValue(value) : "");
  };
  // Consents get their own group at the end of the step.
  const mainFields = visibleFields.filter(
    (field) => !field.advanced && field.type !== "consent" && showFallback(field),
  );
  const consentFieldsShown = visibleFields.filter((field) => field.type === "consent");
  const advancedFields = visibleFields.filter((field) => field.advanced);

  // The bar never moves back while the user moves forward, also when a
  // suggestion adds steps: keep the highest value shown on this step.
  const progress = progressPercent(index, steps.length, selected.length > 0);
  const [shownProgress, setShownProgress] = useState({ index, value: progress });
  const progressChanged = index !== shownProgress.index || progress > shownProgress.value;
  if (progressChanged) {
    // Adjusting state while rendering, as React recommends for derived state.
    setShownProgress({ index, value: progress });
  }
  const progressValue = progressChanged ? progress : shownProgress.value;

  function setInsuranceAdded(type: InsuranceType, added: boolean) {
    const next = added ? [...selected, type] : selected.filter((t) => t !== type);
    form.setValue(INSURANCE_SELECTION_FIELD, getSelectedTypes({ [INSURANCE_SELECTION_FIELD]: next }), {
      shouldDirty: true,
    });
    setAddedLater((current) =>
      added ? [...current.filter((t) => t !== type), type] : current.filter((t) => t !== type),
    );
  }

  const stepUrl = useCallback(
    (stepId: string) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set(STEP_PARAM, stepId);
      params.delete(PRESELECT_PARAM);
      return `?${params.toString()}`;
    },
    [searchParams],
  );

  // Keep the URL in sync with the step actually shown.
  useEffect(() => {
    if (requestedId !== step.id || searchParams.has(PRESELECT_PARAM)) {
      window.history.replaceState(null, "", stepUrl(step.id));
    }
  }, [requestedId, step.id, searchParams, stepUrl]);

  useEffect(() => {
    onStepChange?.(step.id, index + 1);
  }, [onStepChange, step.id, index]);

  // On every step change: reset validation state, scroll up, and move focus
  // to the heading so screen readers announce the new step.
  const headingRef = useRef<HTMLHeadingElement>(null);
  const shownStepId = useRef(step.id);
  useEffect(() => {
    if (shownStepId.current === step.id) {
      return;
    }
    shownStepId.current = step.id;
    form.reset(undefined, {
      keepValues: true,
      keepDefaultValues: true,
      keepDirty: true,
      keepTouched: true,
    });
    window.scrollTo({ top: 0 });
    headingRef.current?.focus({ preventScroll: true });
  }, [step.id, form]);

  // Save a draft on every change (without personal data and consents).
  useEffect(() => {
    saveDraft(config.version, draftableValues(config, values));
  }, [config, values]);

  function goTo(stepId: string) {
    window.history.pushState(null, "", stepUrl(stepId));
  }

  const [completeError, setCompleteError] = useState<string>();
  const onSubmit = form.handleSubmit(async () => {
    if (!isLast) {
      onStepComplete?.(step.id);
      goTo(steps[index + 1].id);
      return;
    }
    setCompleteError(undefined);
    if (!onComplete) {
      setCompleteError("Indsendelse er ikke åbnet endnu.");
      return;
    }
    const error = await onComplete(form.getValues());
    setCompleteError(error);
  });

  return (
    // Desktop: the column (a card as tall as the screen, so it never grows or
    // shrinks as insurances are added; 280 px, the sidebar width in the
    // layout rules) and the form (at most 560 px, the form width) side by
    // side, centered together on the screen (owner, 2026-12-26; the page sets
    // the width, see app/tilbud/page.tsx). Phones: the form only. The form page
    // has no header (owner, 2026-12-16), so the column sticks 24 px from the top.
    <div className="flex flex-1 flex-col lg:grid lg:grid-cols-[17.5rem_minmax(0,1fr)] lg:items-start lg:gap-12">
      <div className="hidden lg:sticky lg:top-6 lg:block">
        <div className="flex h-[calc(100dvh-3rem)] max-h-[52rem] flex-col overflow-y-auto rounded-2xl border bg-card p-6">
        <FormSidebar
          steps={steps}
          index={index}
          selected={selected}
          onGoTo={goTo}
          onAdd={(type) => setInsuranceAdded(type, true)}
          onRemove={(type) => setInsuranceAdded(type, false)}
        />
        </div>
      </div>
      {/* data-clarity-mask: Microsoft Clarity never records what is typed or
          chosen here (see src/lib/tracking/clarity.tsx). */}
      <form
        onSubmit={onSubmit}
        noValidate
        data-later-step={index > 0 ? "" : undefined}
        data-clarity-mask="true"
        className="flex flex-1 flex-col lg:w-full lg:max-w-form lg:pt-4 lg:pb-16"
      >
        {/* On desktop the column shows how far the user has come. On phones
            and tablets the bar at the top does, with the chosen insurances
            behind one button (MobileFormBar). */}
        {index === 0 ? (
          <div className="lg:hidden">
            <StepProgress index={index} total={steps.length} value={progressValue} />
          </div>
        ) : (
          <MobileFormBar
            steps={steps}
            index={index}
            selected={selected}
            value={progressValue}
            onGoTo={goTo}
            onAdd={(type) => setInsuranceAdded(type, true)}
            onRemove={(type) => setInsuranceAdded(type, false)}
            onBack={() => goTo(steps[index - 1].id)}
            busy={form.formState.isSubmitting}
          />
        )}

        <div className="flex-1 sm:flex-none">
          <div className="mt-6 space-y-2 lg:mt-0">
            <h2
              ref={headingRef}
              tabIndex={-1}
              className={cn(
                "font-semibold tracking-tight outline-none",
                // The first step stands under the page's own title.
                index === 0 ? "text-xl" : "text-2xl sm:text-3xl",
              )}
            >
              {step.title}
            </h2>
            {step.description && (
              <p className="text-muted-foreground">{step.description}</p>
            )}
            {step.insuranceType && <SavingsBanner />}
          </div>

          <div className="mt-6 space-y-6">
            {isLast && <SelectedSummary types={selected} />}
            {sections(mainFields, isCollapsed).map((section) =>
              section.kind === "grid" ? (
                <FieldGrid
                  key={section.key}
                  step={step}
                  fields={section.fields}
                  control={form.control}
                  onLookupResult={onLookupResult}
                />
              ) : (
                <AutofillSummary
                  key={section.key}
                  group={section.group}
                  fields={section.fields}
                  values={ownValues}
                  onEdit={() =>
                    setOpenGroups((open) => [...open, `${step.id}:${section.group.id}`])
                  }
                />
              ),
            )}
            {advancedFields.length > 0 && (
              <details className="group rounded-lg border border-border-control transition-colors hover:border-muted-foreground">
                <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 px-4 font-medium [&::-webkit-details-marker]:hidden">
                  Vis flere detaljer (valgfrit)
                  <ChevronDownIcon
                    aria-hidden
                    className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
                  />
                </summary>
                <div className="border-t p-4">
                  <FieldGrid step={step} fields={advancedFields} control={form.control} onLookupResult={onLookupResult} />
                </div>
              </details>
            )}
            {consentFieldsShown.length > 0 && (
              <div className="space-y-4 border-t pt-6">
                <h2 className="font-semibold">Sidste skridt: godkend og modtag tilbud</h2>
                <FieldGrid step={step} fields={consentFieldsShown} control={form.control} />
                <p className="flex items-start gap-2 text-base text-muted-foreground">
                  <ShieldCheckIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-foreground" />
                  Gratis og uforpligtende. Dine oplysninger deles kun med de
                  selskaber, der skal give dig tilbud.
                </p>
              </div>
            )}
            {/* "Vil du også have tilbud på?" at the end of every insurance step,
                on desktop too (owner, 2026-12-15). */}
            {step.insuranceType && (
              <CrossSell
                current={step.insuranceType}
                selected={selected}
                addedLater={addedLater}
                onChange={setInsuranceAdded}
              />
            )}
            {completeError && (
              <p
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-destructive bg-destructive-soft p-4 text-base font-medium text-destructive"
              >
                <CircleAlertIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
                <span>{completeError}</span>
              </p>
            )}
          </div>
        </div>

        <StepNavigation
          canGoBack={index > 0}
          onBack={() => goTo(steps[index - 1].id)}
          isLast={isLast}
          busy={form.formState.isSubmitting}
          incomplete={!stepComplete}
        />
      </form>
    </div>
  );
}

/**
 * The fields of a step in two columns: "half" fields share a row, all
 * others take the full row.
 */
type Section =
  | { kind: "grid"; key: string; fields: FieldConfig[] }
  | { kind: "summary"; key: string; group: AutofillGroup; fields: FieldConfig[] };

/**
 * Splits the fields into runs of ordinary fields and one summary box per
 * autofill group, placed where the group's first collapsed field is.
 */
function sections(fields: readonly FieldConfig[], isCollapsed: (field: FieldConfig) => boolean): Section[] {
  const result: Section[] = [];
  for (const field of fields) {
    const group = isCollapsed(field) ? field.autofillGroup : undefined;
    if (group) {
      const box = result.find(
        (section): section is Extract<Section, { kind: "summary" }> =>
          section.kind === "summary" && section.group.id === group.id,
      );
      if (box) box.fields.push(field);
      else result.push({ kind: "summary", key: `summary-${group.id}`, group, fields: [field] });
      continue;
    }
    const last = result.at(-1);
    if (last?.kind === "grid") last.fields.push(field);
    else result.push({ kind: "grid", key: `grid-${field.name}`, fields: [field] });
  }
  return result;
}

function FieldGrid({
  step,
  fields,
  control,
  onLookupResult,
}: {
  step: StepConfig;
  fields: readonly FieldConfig[];
  control: Control<FormValues>;
  onLookupResult?: (field: FieldConfig, value: string, found: boolean) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-6">
      {fields.map((field) => (
        <div
          key={fieldPath(step, field)}
          className={field.width === "half" ? "col-span-1 min-w-0" : "col-span-2 min-w-0"}
        >
          <FieldRenderer step={step} field={field} control={control} onLookupResult={onLookupResult} />
        </div>
      ))}
    </div>
  );
}

/** One line on the last step: what the user is asking for offers on. */
function SelectedSummary({ types }: { types: InsuranceType[] }) {
  return (
    <p className="rounded-lg bg-accent px-4 py-3 text-base">
      <span className="text-muted-foreground">Du får tilbud på: </span>
      <span className="font-medium">
        {types.map((type) => INSURANCE_TYPE_INFO[type].shortLabel).join(", ")}
      </span>
    </p>
  );
}

/** Placeholder shown while the form loads on the client. */
export function FormWizardSkeleton() {
  return (
    <div aria-hidden className="animate-pulse space-y-6">
      <div className="space-y-2">
        <div className="h-4 w-24 rounded bg-muted" />
        <div className="h-2 rounded-full bg-muted" />
      </div>
      <div className="h-8 w-3/4 rounded bg-muted" />
      <div className="grid gap-3">
        <div className="h-16 rounded-lg bg-muted" />
        <div className="h-16 rounded-lg bg-muted" />
        <div className="h-16 rounded-lg bg-muted" />
      </div>
    </div>
  );
}
