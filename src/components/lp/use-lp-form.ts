"use client";

import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";
import { useForm, useWatch } from "react-hook-form";

import { formConfig, INSURANCE_SELECTION_FIELD } from "@/config/forms";
import type { InsuranceType } from "@/config/forms/insurance-types";
import type { AddressValue } from "@/config/forms/types";
import { LP_PAGES, type LpFlowKey, type LpPage } from "@/config/lp-pages";
import { fitsField, getAutofillRequests, runAutofill } from "@/lib/form/autofill";
import { clearDraft, draftableValues, loadDraft, LP_STORAGE_KEY, saveDraft } from "@/lib/form/draft";
import { fieldLookupUrl, runFieldLookup } from "@/lib/form/field-lookup";
import type { FormValues } from "@/lib/form/step-sequence";
import { STEP_PARAM } from "@/lib/form/url-params";
import { CITY_PARAM, cleanCity } from "@/lib/lp/city";
import {
  addressKey,
  isHomeType,
  LP_STATE,
  lpDefaultValues,
  lpFlowPage,
  lpSelectedTypes,
  lpState,
  typeStep,
  type LpCarState,
  type LpState,
} from "@/lib/lp/screens";

/** A slow register never holds the visitor back: then we just ask. */
const LOOKUP_TIMEOUT_MS = 6000;

const NAVIGATED = "lp-navigated";

function subscribe(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  window.addEventListener(NAVIGATED, onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(NAVIGATED, onChange);
  };
}

/** The screen id in the URL (?trin=), so the browser's back button works. */
export function useRequestedScreen(): string {
  return useSyncExternalStore(
    subscribe,
    () => new URLSearchParams(window.location.search).get(STEP_PARAM) ?? "",
    () => "",
  );
}

/** The city in the ad's link (?by=), once the page runs in the browser. */
export function useCity(): string {
  return useSyncExternalStore(
    subscribe,
    () => cleanCity(new URLSearchParams(window.location.search).get(CITY_PARAM)),
    () => "",
  );
}

/** UTM parameters and click ids stay in the URL; answers never go there. */
export function goToScreen(id: string) {
  const params = new URLSearchParams(window.location.search);
  params.set(STEP_PARAM, id);
  window.history.pushState(null, "", `?${params}`);
  window.dispatchEvent(new Event(NAVIGATED));
}

/** The answers, their draft, and the register lookups of an ad landing page. */
export function useLpForm(page: LpPage) {
  const form = useForm<FormValues>({ defaultValues: lpDefaultValues(page) });
  const values = useWatch({ control: form.control }) as FormValues;
  // A draft belongs to one page: another page starts over.
  const version = `${formConfig.version}:${page.slug}`;
  const sent = useRef(false);

  useEffect(() => {
    // Shown again after a lead was sent (the browser's back button).
    if (sent.current) {
      sent.current = false;
      form.reset(lpDefaultValues(page));
    } else {
      const draft = loadDraft(version, LP_STORAGE_KEY);
      if (draft) form.reset({ ...lpDefaultValues(page), ...draft });
    }
    return form.subscribe({
      formState: { values: true },
      callback: ({ name, values: current }) => {
        if (name) form.clearErrors(name);
        if (!sent.current) {
          saveDraft(version, draftableValues(formConfig, current), LP_STORAGE_KEY);
        }
      },
    });
  }, [form, page, version]);

  const set = useCallback(
    (path: string, value: unknown) => form.setValue(path, value, { shouldDirty: true }),
    [form],
  );
  const patchState = useCallback(
    (patch: Partial<LpState>) => set(LP_STATE, { ...lpState(form.getValues()), ...patch }),
    [form, set],
  );
  const patchCar = useCallback((car: LpCarState) => patchState({ car }), [patchState]);

  const setPlate = useCallback(
    (plate: string | undefined, car: LpCarState) => {
      set("car.hasLicensePlate", plate ? "yes" : "no");
      if (plate) set("car.licensePlate", plate);
      patchCar(car);
    },
    [patchCar, set],
  );

  /** Looks the plate up; if that fails, the car's fields are asked instead. */
  async function lookupPlate(plate: string) {
    const url = fieldLookupUrl("dk-license-plate", plate);
    const answer = url
      ? await Promise.race([
          runFieldLookup("dk-license-plate", url),
          new Promise<undefined>((resolve) => setTimeout(resolve, LOOKUP_TIMEOUT_MS)),
        ])
      : undefined;
    if (answer?.status === "found") {
      const before = lpState(form.getValues()).car;
      setPlate(plate, {
        plate,
        status: "found",
        vehicle: answer.text,
        confirmed: before?.plate === plate && before.confirmed,
      });
    } else {
      setPlate(undefined, { plate, status: "manual", failed: answer ? "not-found" : "unavailable" });
    }
  }

  /**
   * Fills in the home from BBR for the address in the form. Does nothing
   * when it was done for this address, so corrections are kept.
   */
  async function lookupHome(type: InsuranceType, flags: { copied?: boolean; edited?: boolean } = {}) {
    const step = typeStep(type);
    const address = (form.getValues(type) as FormValues).address as AddressValue;
    const key = addressKey(address);
    const before = lpState(form.getValues()).homes?.[type];
    if (before?.address === key) return;

    if (before) {
      // Another home: nothing known about the old one still applies.
      for (const field of step.fields) {
        if (field.autofill) set(`${type}.${field.name}`, undefined);
      }
    }
    const requests = getAutofillRequests(step, step.fields, form.getValues());
    const found = await Promise.race([
      Promise.all(requests.map(async (request) => ({ request, value: await runAutofill(request) }))),
      new Promise<[]>((resolve) => setTimeout(() => resolve([]), LOOKUP_TIMEOUT_MS)),
    ]);
    const filled: string[] = [];
    for (const { request, value } of found) {
      const field = step.fields.find((candidate) => candidate.name === request.target);
      if (field && fitsField(field, value)) {
        set(`${type}.${field.name}`, value);
        filled.push(field.name);
      }
    }
    const homes = lpState(form.getValues()).homes ?? {};
    patchState({ homes: { ...homes, [type]: { address: key, filled, ...flags } } });

    // The other home insurance follows, if its address was copied from this one.
    for (const [other, state] of Object.entries(homes) as [InsuranceType, (typeof homes)[InsuranceType]][]) {
      if (other !== type && state?.copied && !state.edited) {
        set(`${other}.address`, address);
        await lookupHome(other, { copied: true });
      }
    }
    // Both homes were picked at the start: the contents are in the house.
    if (type === "house" && lpState(form.getValues()).chosen?.includes("home_contents")) {
      await copyHome("home_contents");
    }
  }

  /** Uses the home we already know for the other home insurance. */
  async function copyHome(type: InsuranceType) {
    const { homes } = lpState(form.getValues());
    if (!isHomeType(type) || homes?.[type]) return;
    const other: InsuranceType = type === "house" ? "home_contents" : "house";
    const known = (form.getValues(other) ?? {}) as FormValues;
    // A house insurance is never for the flat the visitor lives in.
    if (homes?.[other] && known.address && known.residenceType !== "apartment") {
      set(`${type}.address`, known.address);
      await lookupHome(type, { copied: true });
    }
  }

  /** The flow picked on a page with entries, with what follows from it. */
  function setFlow(flow: LpFlowKey) {
    const before = lpFlowPage(page, lpState(form.getValues()));
    for (const [from, clear] of [[before, true], [LP_PAGES[flow] as LpPage, false]] as const) {
      for (const [type, answers] of Object.entries(from?.presets ?? {})) {
        for (const [name, value] of Object.entries(answers)) set(`${type}.${name}`, clear ? "" : value);
      }
    }
    patchState({ flow });
    set(INSURANCE_SELECTION_FIELD, lpSelectedTypes(page, lpState(form.getValues())));
  }

  /** The insurances picked on the start screen of a page with choices. */
  function setChosen(chosen: InsuranceType[]) {
    patchState({ chosen });
    set(INSURANCE_SELECTION_FIELD, lpSelectedTypes(page, lpState(form.getValues())));
  }

  /** Yes adds the insurance (with the home we already know), no takes it out. */
  async function answerBundle(type: InsuranceType, yes: boolean) {
    if (yes) await copyHome(type);
    const next = lpState(form.getValues());
    patchState({ bundle: { ...next.bundle, [type]: yes ? "yes" : "no" } });
    set(INSURANCE_SELECTION_FIELD, lpSelectedTypes(page, lpState(form.getValues())));
  }

  /** The lead is saved: forget the answers in this browser. */
  function finish() {
    sent.current = true;
    clearDraft(LP_STORAGE_KEY);
  }

  return {
    form, values, flow: lpFlowPage(page, lpState(values)), setFlow, patchState, set, patchCar, setPlate, lookupPlate, lookupHome, copyHome, setChosen, answerBundle, finish,
  };
}

export type LpForm = ReturnType<typeof useLpForm>;
