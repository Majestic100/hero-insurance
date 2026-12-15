import { currentInsurerField, currentPriceField } from "../insurers";
import type { FieldConfig } from "../types";
import {
  BBR_GROUP,
  otherInfoField,
  propertyAddressField,
  ROOF_TYPES,
  YES_NO,
} from "./shared";

export const holidayHomeFields: readonly FieldConfig[] = [
  propertyAddressField("Fritidshusets adresse"),
  {
    type: "single-choice",
    name: "holidayHomeType",
    label: "Hvilken type?",
    layout: "grid",
    options: [
      { value: "summer_house", label: "Sommerhus" },
      { value: "allotment_house", label: "Kolonihavehus" },
      { value: "other", label: "Andet" },
    ],
    autofill: { from: "address", lookup: "bbr-holiday-home-type" },
    autofillGroup: BBR_GROUP,
  },
  {
    type: "number",
    name: "livingArea",
    label: "Areal",
    description: "Står i BBR eller på din ejendomsvurdering.",
    placeholder: "Fx 70",
    min: 10,
    max: 1000,
    unit: "m²",
    autofill: { from: "address", lookup: "bbr-living-area" },
    autofillGroup: BBR_GROUP,
  },
  {
    type: "year",
    name: "buildYear",
    label: "Byggeår",
    placeholder: "Fx 1980",
    minYear: 1600,
    autofill: { from: "address", lookup: "bbr-build-year" },
    autofillGroup: BBR_GROUP,
  },
  {
    type: "single-choice",
    name: "roofType",
    label: "Hvad er taget lavet af?",
    options: ROOF_TYPES,
    autofill: { from: "address", lookup: "bbr-roof-type" },
    autofillGroup: BBR_GROUP,
  },
  {
    type: "single-choice",
    name: "rentedOut",
    label: "Lejer du fritidshuset ud?",
    layout: "grid",
    options: YES_NO,
  },
  currentInsurerField(),
  currentPriceField(),
  otherInfoField(),
];
