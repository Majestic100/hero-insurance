import { INSURANCE_TYPES } from "@/config/forms/insurance-types";
import type {
  AddressValue,
  AutofillLookup,
  FieldConfig,
  StepConfig,
} from "@/config/forms/types";
import { getSelectedTypes, type FormValues } from "./step-sequence";
import { stepValues } from "./visibility";

/**
 * Autofill: fields that are filled in from another field (`autofill` in
 * the field config). Lookups either call our own server endpoints, which
 * call the registers (no keys in the browser), or derive the value
 * directly from the source (parts of an address).
 */

/**
 * A lookup derives the value from the source, calls an endpoint, or both:
 * derive first, the endpoint when deriving gives nothing.
 */
type Lookup = {
  derive?: (source: unknown) => unknown;
  /** The endpoint to call for this source value, or undefined to skip. */
  url?: (source: unknown) => string | undefined;
  /** The value to fill in from the endpoint's JSON response. */
  read?: (body: unknown) => unknown;
};

/** The DAR id of an address picked from the list. */
function addressId(source: unknown): string | undefined {
  const id = (source as Partial<AddressValue> | null | undefined)?.id;
  return typeof id === "string" && id ? id : undefined;
}

function addressText(source: unknown): string | undefined {
  const text = (source as Partial<AddressValue> | null | undefined)?.text;
  return typeof text === "string" && text.trim() ? text.replace(/\s+/g, " ").trim() : undefined;
}

/** Floor and door in a DAR address: "st. tv", "1. 2", "kl.", "th". */
const UNIT_PART = /^((st|kl|\d{1,2})\.?(\s+\S{1,4})?|tv|th|mf)$/i;

/**
 * Splits an address: "Strandvejen 100, Reersø, 4281 Gørlev" -> street
 * "Strandvejen 100", postal code "4281", city "Gørlev". Floor and door stay
 * in the street ("Jyllands Allé 20, st. 1"); a district name is dropped.
 * Works for typed text too, with or without commas, as long as it has a
 * house number and ends in "<postal code> <city>".
 */
export function splitAddress(
  source: unknown,
): { street: string; postalCode: string; city: string } | undefined {
  const text = addressText(source);
  const match = text ? /^(.+?),?\s+(\d{4})\s+(\S.*)$/.exec(text) : null;
  if (!match) {
    return undefined;
  }
  const [first, ...rest] = match[1].split(",").map((part) => part.trim()).filter(Boolean);
  if (!first || !/\d/.test(first)) {
    return undefined;
  }
  const street = [first, ...rest.filter((part) => UNIT_PART.test(part))].join(", ");
  return { street, postalCode: match[2], city: match[3].trim() };
}

function postalCodeUrl(code: unknown): string | undefined {
  const value = typeof code === "string" ? code.trim() : "";
  return /^\d{4}$/.test(value) ? `/api/postnummer/${value}` : undefined;
}

/** The BBR fact each BBR lookup fills in (also used on the server). */
export const BBR_FACT_BY_LOOKUP = {
  "bbr-build-year": "buildYear",
  "bbr-living-area": "livingArea",
  "bbr-roof-type": "roofType",
  "bbr-residence-type": "residenceType",
  "bbr-house-type": "houseType",
  "bbr-holiday-home-type": "holidayHomeType",
  "bbr-tenure": "tenure",
} as const satisfies Partial<Record<AutofillLookup, string>>;

function bbr(
  key:
    | "buildYear"
    | "livingArea"
    | "roofType"
    | "residenceType"
    | "houseType"
    | "holidayHomeType"
    | "tenure",
): Lookup {
  return {
    url: (source) => {
      const id = addressId(source);
      return id ? `/api/bbr/${id}` : undefined;
    },
    read: (body) => (body as Record<string, unknown> | null)?.[key],
  };
}

function readCity(body: unknown): string | undefined {
  const city = (body as { city?: unknown } | null)?.city;
  return typeof city === "string" && city.trim() ? city.trim() : undefined;
}

const LOOKUPS: Record<AutofillLookup, Lookup> = {
  "dk-postal-code-city": { url: postalCodeUrl, read: readCity },
  "bbr-build-year": bbr("buildYear"),
  "bbr-living-area": bbr("livingArea"),
  "bbr-roof-type": bbr("roofType"),
  "bbr-residence-type": bbr("residenceType"),
  "bbr-house-type": bbr("houseType"),
  "bbr-holiday-home-type": bbr("holidayHomeType"),
  "bbr-tenure": bbr("tenure"),
  "address-street": { derive: (source) => splitAddress(source)?.street },
  "address-postal-code": { derive: (source) => splitAddress(source)?.postalCode },
  // The city as written in the address; else from a postal code field.
  "address-city": {
    derive: (source) => splitAddress(source)?.city,
    url: postalCodeUrl,
    read: readCity,
  },
  "address-copy": {
    derive: (source) => {
      const text = addressText(source);
      const id = addressId(source);
      return text ? { text, ...(id ? { id } : {}) } : undefined;
    },
  },
};

export type AutofillRequest = {
  /** Name of the field to fill, within the step's values. */
  target: string;
  lookup: AutofillLookup;
  /** Set for lookups that call an endpoint. */
  url?: string;
  /** Set for lookups derived directly from the source. */
  value?: unknown;
};

function isFilled(value: unknown): boolean {
  if (value === undefined || value === null) {
    return false;
  }
  if (typeof value === "string") {
    return value.trim() !== "";
  }
  if (typeof value === "object" && "text" in value) {
    return typeof value.text === "string" && value.text.trim() !== "";
  }
  return true;
}

/**
 * The filled source values, in order: fields in the same step, or
 * "<type>.<field>" in an insurance step, counted only while that
 * insurance is selected.
 */
function readSources(
  step: StepConfig,
  values: FormValues,
  from: string | readonly string[],
): unknown[] {
  const own = stepValues(step, values);
  const selected = getSelectedTypes(values);
  return (typeof from === "string" ? [from] : from)
    .map((path) => {
      const dot = path.indexOf(".");
      const first = dot === -1 ? path : path.slice(0, dot);
      const rest = path.slice(dot + 1);
      const isInsurance =
        dot !== -1 && (INSURANCE_TYPES as readonly string[]).includes(first);
      return isInsurance
        ? selected.includes(first as (typeof selected)[number])
          ? (values[first] as FormValues | undefined)?.[rest]
          : undefined
        : own[path];
    })
    .filter(isFilled);
}

/** The lookups to run for a step's current values. */
export function getAutofillRequests(
  step: StepConfig,
  fields: readonly FieldConfig[],
  values: FormValues,
): AutofillRequest[] {
  return fields.flatMap((field): AutofillRequest[] => {
    if (!field.autofill) {
      return [];
    }
    const { lookup } = field.autofill;
    const definition = LOOKUPS[lookup];
    // The first source that gives something wins.
    for (const source of readSources(step, values, field.autofill.from)) {
      const value = definition.derive?.(source);
      if (value !== undefined) {
        return [{ target: field.name, lookup, value }];
      }
      const url = definition.read ? definition.url?.(source) : undefined;
      if (url) {
        return [{ target: field.name, lookup, url }];
      }
    }
    return [];
  });
}

/** Same value, also for objects (an address). */
export function sameValue(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) {
    return true;
  }
  return (
    typeof a === "object" && a !== null && typeof b === "object" && b !== null &&
    JSON.stringify(a) === JSON.stringify(b)
  );
}

/**
 * Whether a lookup may write the field: only when it is empty, still
 * holds the value we filled in last time (the user has not changed it),
 * or already holds the new value (back on the step, from the draft).
 */
export function mayAutofill(current: unknown, lastFilled: unknown, next?: unknown): boolean {
  return !isFilled(current) || sameValue(current, lastFilled) || sameValue(current, next);
}

/** Whether the field accepts the value, so autofill never makes it invalid. */
export function fitsField(field: FieldConfig, value: unknown): boolean {
  switch (field.type) {
    case "text":
      return (
        typeof value === "string" &&
        value.trim() !== "" &&
        value.length <= (field.maxLength ?? 100)
      );
    case "number":
      return (
        Number.isInteger(value) &&
        (value as number) >= field.min &&
        (value as number) <= field.max
      );
    case "year": {
      const maxYear = new Date().getFullYear() - (field.maxYearsAgo ?? 0);
      return (
        Number.isInteger(value) &&
        (value as number) >= field.minYear &&
        (value as number) <= maxYear
      );
    }
    case "single-choice":
    case "select":
      return field.options.some((option) => option.value === value);
    case "address":
      return addressText(value) !== undefined;
    default:
      return false;
  }
}

/**
 * Responses per URL for this page view. Several lookups share one call
 * (the BBR facts). Failed calls are forgotten, so a later try can work.
 */
const responses = new Map<string, Promise<unknown>>();

async function fetchBody(url: string): Promise<unknown> {
  const response = await fetch(url);
  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(`Lookup answered ${response.status}`);
  }
  return response.json();
}

/**
 * Runs a lookup. Resolves to the value, or undefined when there is none
 * (unknown, endpoint unavailable). Never throws.
 */
export async function runAutofill(request: AutofillRequest): Promise<unknown> {
  if (!request.url) {
    return request.value;
  }
  const definition = LOOKUPS[request.lookup];
  if (!definition.read) {
    return undefined;
  }
  let body = responses.get(request.url);
  if (!body) {
    body = fetchBody(request.url);
    responses.set(request.url, body);
  }
  try {
    const result = await body;
    return result === null ? undefined : definition.read(result);
  } catch {
    responses.delete(request.url);
    return undefined;
  }
}
