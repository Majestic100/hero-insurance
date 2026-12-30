import { formConfig, INSURANCE_SELECTION_FIELD } from "@/config/forms";
import { INSURANCE_TYPE_INFO, type InsuranceType } from "@/config/forms/insurance-types";
import type { FieldConfig, FormConfig, StepConfig } from "@/config/forms/types";
import { LP_PAGES, type LpFlowKey, type LpPage } from "@/config/lp-pages";
import { normalizePlateInput } from "@/lib/form/plate-prefill";
import { PRICE_STATUSES, yearlyPrice, type PricePeriod } from "@/lib/pristjek";
import type { FormValues } from "@/lib/form/step-sequence";
import { getVisibleFields, stepValues } from "@/lib/form/visibility";
import { buildDefaultValues, buildFieldSchema } from "@/lib/schemas/build-schema";

/**
 * The screens of an ad landing page (/lp/<slug>), worked out from the
 * answers so far: one question per screen, taken from the form config.
 * Pure (no React), so it is unit tested.
 */

const STEPS = (formConfig as FormConfig).steps;

export const CONTACT_STEP = STEPS[STEPS.length - 1];

export function typeStep(type: InsuranceType): StepConfig {
  return STEPS.find((step) => step.insuranceType === type) as StepConfig;
}

/** The key in the form values for what the flow itself remembers. Never sent. */
export const LP_STATE = "lp";

export type LpCarState = {
  /** The normalized plate that was looked up. */
  plate?: string;
  /**
   * found: the motor register knows it. manual: the visitor fills in the
   * car. unverified: the register is down, the plate is sent anyway and
   * looked up on the server when the lead is saved.
   */
  status?: "found" | "manual" | "unverified";
  /** "Toyota Yaris 1.0 (2018)". */
  vehicle?: string;
  confirmed?: boolean;
  /** The visitor said "Nej, det er ikke min bil". */
  rejected?: boolean;
  /** Why the manual fields are shown, when a lookup failed. */
  failed?: "not-found" | "unavailable";
  /** The make the model was chosen for. */
  make?: string;
};

export type LpHomeState = {
  /** The address the BBR lookup was made for (id or text). */
  address: string;
  /** Fields BBR filled in: shown together, not asked for. */
  filled: string[];
  /** The address was copied from the other home insurance. */
  copied?: boolean;
  /** The visitor changed the copied address. */
  edited?: boolean;
};

export type LpState = {
  car?: LpCarState;
  homes?: Partial<Record<InsuranceType, LpHomeState>>;
  bundle?: Partial<Record<InsuranceType, "yes" | "no">>;
  /** Picked on the start screen of a page with choices. */
  chosen?: InsuranceType[];
  /** The flow picked on a page with entries. */
  flow?: LpFlowKey;
  /** What was typed in the price check. */
  price?: {
    text: string;
    period: PricePeriod;
    postalCode: string;
    /** The result was seen, and the visitor went on. */
    seen?: boolean;
  };
};

export function lpState(values: FormValues): LpState {
  return (values[LP_STATE] as LpState | undefined) ?? {};
}

/** The page whose questions are asked: the page itself, or the picked flow. */
export function lpFlowPage(page: LpPage, state: LpState): LpPage | undefined {
  if (!page.entries) return page;
  return page.entries.some(({ flow }) => flow === state.flow) ? LP_PAGES[state.flow!] : undefined;
}

type Base = {
  /** Stable, in the URL (?trin=<id>) and in the step counter. */
  id: string;
  /**
   * Passed with valid answers. Worked out only when asked for: checking a
   * year reads the clock, which the server must not do when it renders the
   * start screen at build time.
   */
  done: () => boolean;
  /** 0-100, never moves back while the visitor moves forward. */
  progress: number;
};

export type LpScreen = Base &
  (
    | { kind: "choose" }
    | { kind: "pick" }
    | { kind: "price" }
    | { kind: "result" }
    | { kind: "plate"; type: InsuranceType }
    | { kind: "vehicle"; type: InsuranceType }
    | { kind: "address"; type: InsuranceType }
    | { kind: "home"; type: InsuranceType; fields: FieldConfig[] }
    | { kind: "question"; step: StepConfig; field: FieldConfig }
    | { kind: "bundle"; type: InsuranceType; question: string }
    | { kind: "contact" }
  );

type Draft = LpScreen extends infer S ? (S extends LpScreen ? Omit<S, "progress"> : never) : never;

const HOME_TYPES: readonly InsuranceType[] = ["house", "home_contents"];
/** Insurances of the home the visitor lives in, so one address does for both. */
export const isHomeType = (type: InsuranceType) => HOME_TYPES.includes(type);
/** Starts with an address and what BBR knows about it. */
const hasAddress = (type: InsuranceType) => isHomeType(type) || type === "holiday_home";

/** Asked on their own screens before the contact step. */
const ABOUT_FIELDS = ["birthYear", "rkiRegistered"];

const kebab = (name: string) => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

function questionId(step: StepConfig, field: FieldConfig): string {
  const name = kebab(field.name);
  return step.insuranceType ? `${INSURANCE_TYPE_INFO[step.insuranceType].slug}-${name}` : name;
}

export function addressKey(value: unknown): string {
  const address = value as { text?: unknown; id?: unknown } | undefined;
  if (typeof address?.id === "string" && address.id) return address.id;
  return typeof address?.text === "string" ? address.text.trim() : "";
}

export function isValidAnswer(step: StepConfig, field: FieldConfig, values: FormValues): boolean {
  return buildFieldSchema(field).safeParse(stepValues(step, values)[field.name]).success;
}

function question(step: StepConfig, field: FieldConfig, values: FormValues): Draft {
  return {
    kind: "question",
    id: questionId(step, field),
    step,
    field,
    done: () => isValidAnswer(step, field, values),
  };
}

/** Handled by the start screens, so never asked as a question of its own. */
const START_FIELDS = ["hasLicensePlate", "licensePlate", "address"];

type TypeOptions = {
  isStart: boolean;
  askOptional: boolean;
  /** The plate and the price were typed in the price check. */
  priceChecked?: boolean;
};

/**
 * `isStart`: the plate or address is the page's start screen. `askOptional`:
 * optional questions are only asked about the first insurance.
 */
function typeScreens(
  type: InsuranceType,
  { isStart, askOptional, priceChecked = false }: TypeOptions,
  values: FormValues,
  flow: LpPage,
): Draft[] {
  const step = typeStep(type);
  const slug = INSURANCE_TYPE_INFO[type].slug;
  const own = stepValues(step, values);
  const state = lpState(values);
  const screens: Draft[] = [];
  let filled: string[] = [];

  if (hasAddress(type)) {
    const home = state.homes?.[type];
    if (!home?.copied) {
      screens.push({
        kind: "address",
        id: isStart ? "start" : `${slug}-adresse`,
        type,
        done: () => home !== undefined && home.address === addressKey(own.address),
      });
    }
    filled = home?.filled ?? [];
    const fields = step.fields.filter((field) => filled.includes(field.name));
    if (fields.length > 0 || home?.copied) {
      screens.push({
        kind: "home",
        id: `${slug}-bolig`,
        type,
        fields,
        done: () => fields.every((field) => isValidAnswer(step, field, values)),
      });
    }
  } else if (type === "car") {
    const car = state.car;
    // Asked again after the price check only to correct it.
    if (!priceChecked || car?.rejected) {
      screens.push({
        kind: "plate",
        id: isStart ? "start" : `${slug}-nummerplade`,
        type,
        done: () =>
          car?.status === "manual" ||
          (car?.status !== undefined && car.plate === normalizePlateInput(String(own.licensePlate ?? ""))),
      });
    }
    if (car?.status === "found") {
      screens.push({ kind: "vehicle", id: `${slug}-bekraeft`, type, done: () => car.confirmed === true });
    }
  }

  for (const field of getVisibleFields(step, values)) {
    if (field.advanced || START_FIELDS.includes(field.name) || filled.includes(field.name)) continue;
    if (field.optional && !askOptional) continue;
    if (flow.presets?.[type]?.[field.name] !== undefined || flow.skip?.includes(`${type}.${field.name}`)) continue;
    if (priceChecked && field.name === "currentMonthlyPrice") continue;
    screens.push(question(step, field, values));
  }
  return screens;
}

/** The other insurance about the same home: only what the primary one did not ask. */
function alsoScreens(flow: LpPage, values: FormValues): Draft[] {
  if (!flow.also) return [];
  const { type, same } = flow.also;
  const step = typeStep(type);
  return getVisibleFields(step, values)
    .filter(
      (field) =>
        !field.optional &&
        !field.advanced &&
        !same.includes(field.name) &&
        flow.presets?.[type]?.[field.name] === undefined,
    )
    .map((field) => question(step, field, values));
}

/** Typed in the price check: a price, and the plate or the postal code. */
function isPriceDone(state: LpState): boolean {
  const { flow, price, car } = state;
  if (!flow || !price || yearlyPrice(price.text, price.period) === undefined) return false;
  return LP_PAGES[flow].start === "plate"
    ? car?.status !== undefined || car?.rejected === true
    : /^\d{4}$/.test(price.postalCode);
}

export function buildScreens(page: LpPage, values: FormValues): LpScreen[] {
  const state = lpState(values);
  const flow = lpFlowPage(page, state);
  const priceChecked = page.start === "price";
  const isStart = !page.entries;
  // Each part of the flow has a fixed share of the bar, so screens added by
  // an answer never push it back.
  const parts: { screens: Draft[]; share: number }[] = [];
  if (page.entries) {
    parts.push({
      screens: priceChecked
        ? [
            { kind: "price", id: "start", done: () => isPriceDone(state) },
            { kind: "result", id: "resultat", done: () => state.price?.seen === true },
          ]
        : [{ kind: "pick", id: "start", done: () => flow !== undefined }],
      share: 10,
    });
  }
  const share = isStart ? 45 : 35;
  if (flow?.primary) {
    parts.push({
      screens: [
        ...typeScreens(flow.primary, { isStart, askOptional: true, priceChecked }, values, flow),
        ...alsoScreens(flow, values),
      ],
      share,
    });
  } else if (flow) {
    const chosen = lpSelectedTypes(page, state);
    parts.push({
      screens: [{ kind: "choose", id: isStart ? "start" : "valg", done: () => chosen.length > 0 }],
      share: 5,
    });
    chosen.forEach((type, index) =>
      parts.push({
        screens: typeScreens(type, { isStart: false, askOptional: index === 0 }, values, flow),
        share: (share + 25) / chosen.length,
      }),
    );
  }
  for (const { type, question: text, unless } of flow?.bundles ?? []) {
    const answer = state.bundle?.[type];
    if (unless && answer !== "yes") {
      const [about, name] = unless.answer.split(".");
      if ((values[about] as FormValues | undefined)?.[name] === unless.equals) continue;
    }
    const slug = INSURANCE_TYPE_INFO[type].slug;
    parts.push({
      screens: [
        { kind: "bundle", id: `tilvalg-${slug}`, type, question: text, done: () => answer !== undefined },
        ...(answer === "yes"
          ? typeScreens(type, { isStart: false, askOptional: false }, values, flow!)
          : []),
      ],
      share: 30 / flow!.bundles.length,
    });
  }
  parts.push({
    screens: CONTACT_STEP.fields
      .filter((field) => ABOUT_FIELDS.includes(field.name))
      .map((field) => question(CONTACT_STEP, field, values)),
    share: 15,
  });

  const result: LpScreen[] = [];
  let from = 5;
  for (const { screens, share } of parts) {
    screens.forEach((screen, index) => {
      result.push({
        ...screen,
        progress: Math.round(from + (share * index) / screens.length),
      } as LpScreen);
    });
    from += share;
  }
  result.push({ kind: "contact", id: "kontakt", done: () => false, progress: 95 });
  return result;
}

/**
 * The screen to show: the requested one, unless an earlier one is not
 * answered yet (a deep link, a reload, the browser's forward button).
 */
export function currentIndex(screens: readonly LpScreen[], requested: string): number {
  if (!requested) return 0;
  const firstOpen = screens.findIndex((screen) => !screen.done());
  const wanted = screens.findIndex((screen) => screen.id === requested);
  return wanted === -1 ? firstOpen : Math.min(wanted, firstOpen);
}

/** The flow's insurance, or the picked ones, plus the ones the visitor said yes to. */
export function lpSelectedTypes(page: LpPage, state: LpState): InsuranceType[] {
  const flow = lpFlowPage(page, state);
  if (!flow) return [];
  const first = flow.primary
    ? [flow.primary, ...(flow.also ? [flow.also.type] : [])]
    : (flow.choices ?? []).map(({ type }) => type).filter((type) => state.chosen?.includes(type));
  return [
    ...first,
    ...flow.bundles.map((bundle) => bundle.type).filter((type) => state.bundle?.[type] === "yes"),
  ];
}

/** Empty answers. Nothing is picked in advance: every question is asked. */
export function lpDefaultValues(page: LpPage): FormValues {
  const values = buildDefaultValues(formConfig);
  for (const step of STEPS) {
    const target = step.insuranceType ? (values[step.insuranceType] as FormValues) : values;
    for (const field of step.fields) {
      if (field.type === "single-choice") target[field.name] = undefined;
    }
  }
  for (const [type, answers] of Object.entries(page.presets ?? {})) {
    Object.assign(values[type] as FormValues, answers);
  }
  values[INSURANCE_SELECTION_FIELD] = lpSelectedTypes(page, {});
  values[LP_STATE] = {};
  return values;
}

/**
 * The values to send: the answers without the flow's own state, and with
 * the shared answers copied to the other insurance about the same home.
 */
export function lpLeadValues(page: LpPage, values: FormValues): FormValues {
  const copy = { ...values };
  delete copy[LP_STATE];
  const flow = lpFlowPage(page, lpState(values));
  if (flow?.primary && flow.also) {
    const from = (values[flow.primary] ?? {}) as FormValues;
    copy[flow.also.type] = {
      ...(values[flow.also.type] as FormValues),
      ...Object.fromEntries(flow.also.same.map((name) => [name, from[name]])),
    };
  }
  return copy;
}

/** Step id in the anonymous step counter, e.g. "lp-bil-start". */
export function lpCounterId(page: LpPage, screenId: string): string {
  return `lp-${page.guide ? "guide-" : ""}${page.slug}-${screenId}`;
}

/** Counts what is picked on the start screen, e.g. "valg-bil". */
export function lpChoiceId(slug: string): string {
  return `valg-${slug}`;
}

/** Every step id a page can count, so the counter accepts nothing else. */
export function lpCounterIds(page: LpPage): string[] {
  const ids = new Set(["start", "kontakt", ...ABOUT_FIELDS.map(kebab)]);
  const add = (...items: string[]) => items.forEach((id) => ids.add(id));
  const flows: readonly LpPage[] = page.entries
    ? page.entries.map(({ flow }) => LP_PAGES[flow])
    : [page];
  if (page.entries) add(...page.entries.map(({ flow }) => lpChoiceId(flow)), "valg");
  if (page.start === "price") {
    add("resultat", ...PRICE_STATUSES.map((status) => `resultat-${status}`));
  }
  for (const flow of flows) {
    const choices = (flow.choices ?? []).map(({ type }) => type);
    add(...choices.map((type) => lpChoiceId(INSURANCE_TYPE_INFO[type].slug)));
    const types = [
      ...(flow.primary ? [flow.primary] : choices),
      ...(flow.also ? [flow.also.type] : []),
      ...flow.bundles.map((bundle) => bundle.type),
    ];
    for (const type of types) {
      const slug = INSURANCE_TYPE_INFO[type].slug;
      add(`${slug}-nummerplade`, `${slug}-bekraeft`, `${slug}-adresse`, `${slug}-bolig`);
      const step = typeStep(type);
      add(...step.fields.filter((field) => !field.advanced).map((field) => questionId(step, field)));
    }
    for (const { type } of flow.bundles) {
      const id = `tilvalg-${INSURANCE_TYPE_INFO[type].slug}`;
      add(id, `${id}-ja`, `${id}-nej`);
    }
  }
  return [...ids].map((id) => lpCounterId(page, id));
}
