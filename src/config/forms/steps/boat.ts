import { currentInsurerField } from "../insurers";
import type { FieldConfig } from "../types";
import { otherInfoField } from "./shared";

/**
 * Only type, make and model, and value are required; the rest sits under
 * "Vis flere detaljer" so the step stays short (owner, 2026-12-15). The
 * partner asks for what is missing when they call.
 */
export const boatFields: readonly FieldConfig[] = [
  {
    type: "single-choice",
    name: "boatType",
    label: "Hvilken type båd har du?",
    layout: "grid",
    options: [
      { value: "sailboat", label: "Sejlbåd" },
      { value: "motorboat", label: "Motorbåd" },
      { value: "speedboat", label: "Speedbåd" },
      { value: "dinghy", label: "Jolle, kajak eller kano" },
      { value: "other", label: "Andet" },
    ],
  },
  {
    type: "text",
    name: "makeAndModel",
    label: "Bådens mærke og model",
    placeholder: "Fx Bavaria 32",
    maxLength: 80,
  },
  {
    type: "number",
    name: "lengthFeet",
    label: "Bådens længde",
    placeholder: "Fx 28",
    min: 5,
    max: 150,
    unit: "fod",
    optional: true,
    advanced: true,
  },
  {
    // An amount, not a range: fits every insurer's price groups.
    type: "number",
    name: "value",
    label: "Hvad er båden værd?",
    description: "Ca. hvad du ville kunne sælge den for.",
    placeholder: "Fx 150.000",
    min: 1000,
    max: 50000000,
    unit: "kr.",
  },
  {
    type: "number",
    name: "enginePower",
    label: "Motorens hestekræfter",
    description: "Lad feltet stå tomt, hvis båden ikke har motor.",
    placeholder: "Fx 20",
    min: 1,
    max: 2000,
    unit: "hk",
    optional: true,
    advanced: true,
  },
  {
    type: "number",
    name: "topSpeed",
    label: "Ca. topfart",
    description: "Hurtige både kræver lovpligtig ansvarsforsikring.",
    placeholder: "Fx 20",
    min: 1,
    max: 120,
    unit: "knob",
    optional: true,
    advanced: true,
  },
  {
    type: "select",
    name: "engineType",
    label: "Motortype",
    placeholder: "Vælg",
    options: [
      { value: "inboard", label: "Indenbords" },
      { value: "outboard", label: "Påhængsmotor" },
      { value: "none", label: "Ingen motor" },
      { value: "other", label: "Andet" },
      { value: "unknown", label: "Ved ikke" },
    ],
    width: "half",
    optional: true,
    advanced: true,
  },
  {
    type: "year",
    name: "buildYear",
    label: "Byggeår",
    placeholder: "Fx 2005",
    minYear: 1900,
    width: "half",
    optional: true,
    advanced: true,
  },
  {
    type: "single-choice",
    name: "mooring",
    label: "Hvor ligger båden?",
    layout: "grid",
    options: [
      { value: "harbour", label: "I havn" },
      { value: "trailer", label: "På trailer" },
      { value: "land", label: "På land" },
      { value: "other", label: "Andet" },
    ],
    optional: true,
    advanced: true,
  },
  {
    type: "single-choice",
    name: "sailingArea",
    label: "Hvor sejler du?",
    layout: "grid",
    options: [
      { value: "danish", label: "Danske farvande" },
      { value: "scandinavian", label: "Skandinavien" },
      { value: "european", label: "Europa" },
      { value: "international", label: "Hele verden" },
      { value: "unknown", label: "Ved ikke" },
    ],
    optional: true,
    advanced: true,
  },
  {
    type: "single-choice",
    name: "coverage",
    label: "Hvilken dækning ønsker du?",
    options: [
      {
        value: "liability",
        label: "Kun ansvar",
        description: "Skader, du laver på andre og deres ting",
      },
      {
        value: "comprehensive",
        label: "Ansvar og kasko",
        description: "Også skader på din egen båd",
      },
      { value: "unknown", label: "Ved ikke" },
    ],
    optional: true,
    advanced: true,
  },
  currentInsurerField(),
  otherInfoField(),
];
