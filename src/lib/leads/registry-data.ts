import "server-only";

import type { AddressValue, FormConfig } from "@/config/forms/types";
import { BBR_FACT_BY_LOOKUP } from "@/lib/form/autofill";
import { lookupBuilding } from "@/lib/integrations/bbr/building";
import type { BuildingFacts } from "@/lib/integrations/bbr/building-parse";
import { getSelectedTypes, type FormValues } from "@/lib/form/step-sequence";
import {
  isLicensePlateLookupConfigured,
  lookupVehicle,
} from "@/lib/integrations/license-plate/motorapi";
import type { VehicleFacts } from "@/lib/integrations/license-plate/vehicle-parse";
import {
  summarizeVehicle,
  type VehicleSummary,
} from "@/lib/integrations/license-plate/vehicle-summary";

/** Short, so a slow register never holds up saving the lead. */
const LOOKUP_TIMEOUT_MS = 3000;

export type RegistryRecord = {
  source: "motorapi";
  fetchedAt: string;
  /** The same fixed fields for every lead (make, model, model year and its source, fuel, ...). */
  summary: VehicleSummary;
  /** Everything the register has. */
  vehicle: VehicleFacts;
};

/**
 * Adds register data to the parsed values, for the partners: for every
 * selected insurance step, each field with `lookup: "dk-license-plate"` is
 * looked up on the server and saved under `registry.<field name>` in that
 * insurance's answers. Done here, never taken from the browser. Lookups
 * that fail or find nothing are left out; the lead is saved regardless.
 */
export async function addRegistryData(
  config: FormConfig,
  parsed: FormValues,
): Promise<FormValues> {
  const withBbr = await addBbrSources(config, parsed);
  if (!isLicensePlateLookupConfigured()) {
    return withBbr;
  }
  parsed = withBbr;
  const selected = getSelectedTypes(parsed);
  const values = structuredClone(parsed);
  const lookups: Promise<void>[] = [];

  for (const step of config.steps) {
    if (!step.insuranceType || !selected.includes(step.insuranceType)) {
      continue;
    }
    const answers = values[step.insuranceType] as FormValues | undefined;
    for (const field of step.fields) {
      const plate = answers?.[field.name];
      if (field.type !== "text" || field.lookup !== "dk-license-plate" || typeof plate !== "string") {
        continue;
      }
      lookups.push(
        lookupVehicle(plate, { timeoutMs: LOOKUP_TIMEOUT_MS })
          .then((vehicle) => {
            if (vehicle && answers) {
              const registry = (answers.registry ??= {}) as Record<string, RegistryRecord>;
              registry[field.name] = {
                source: "motorapi",
                fetchedAt: new Date().toISOString(),
                summary: summarizeVehicle(vehicle),
                vehicle,
              };
            }
          })
          .catch((error: unknown) => {
            console.error(
              "[leads] registry lookup failed:",
              error instanceof Error ? error.message : "unknown",
            );
          }),
      );
    }
  }

  await Promise.all(lookups);
  return values;
}

/**
 * Where a home fact came from: BBR (and the customer kept it), BBR but the
 * customer changed it, or the customer alone (BBR had nothing).
 */
export type FactOrigin = "bbr" | "changed" | "customer";

export type BbrRecord = {
  source: "bbr";
  fetchedAt: string;
  /** What BBR had for the address. */
  facts: BuildingFacts;
  /** Per answered field (form name): where its value came from. */
  origin: Record<string, FactOrigin>;
};

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T | undefined> {
  return Promise.race([promise, new Promise<undefined>((resolve) => setTimeout(resolve, ms))]);
}

/**
 * Looks the address up in BBR again on the server and records, per home
 * fact, whether the answer is BBR's, BBR's changed by the customer, or the
 * customer's own (`registry.bbr` in the insurance's answers). Never taken
 * from the browser. A failed lookup leaves the record out.
 */
export async function addBbrSources(config: FormConfig, parsed: FormValues): Promise<FormValues> {
  const selected = getSelectedTypes(parsed);
  const values = structuredClone(parsed);
  const lookups: Promise<void>[] = [];
  for (const step of config.steps) {
    if (!step.insuranceType || !selected.includes(step.insuranceType)) continue;
    const answers = values[step.insuranceType] as FormValues | undefined;
    const bbrFields = step.fields.flatMap((field) => {
      const lookup = field.autofill?.lookup;
      const fact = lookup && lookup in BBR_FACT_BY_LOOKUP
        ? BBR_FACT_BY_LOOKUP[lookup as keyof typeof BBR_FACT_BY_LOOKUP]
        : undefined;
      return fact ? [{ name: field.name, fact, from: field.autofill!.from }] : [];
    });
    const addressName = bbrFields[0]?.from;
    const address = typeof addressName === "string" ? (answers?.[addressName] as AddressValue | undefined) : undefined;
    if (!answers || !address?.id || bbrFields.length === 0) continue;
    lookups.push(
      withTimeout(lookupBuilding(address.id), LOOKUP_TIMEOUT_MS)
        .then((facts) => {
          if (!facts) return;
          const origin: Record<string, FactOrigin> = {};
          for (const { name, fact } of bbrFields) {
            const answer = answers[name];
            if (answer === undefined || answer === null || answer === "") continue;
            const known = facts[fact];
            origin[name] = known === undefined ? "customer" : known === answer ? "bbr" : "changed";
          }
          const registry = (answers.registry ??= {}) as Record<string, unknown>;
          registry.bbr = { source: "bbr", fetchedAt: new Date().toISOString(), facts, origin } satisfies BbrRecord;
        })
        .catch((error: unknown) => {
          console.error("[leads] BBR lookup failed:", error instanceof Error ? error.message : "unknown");
        }),
    );
  }
  if (lookups.length === 0) {
    return parsed;
  }
  await Promise.all(lookups);
  return values;
}
