import { currentInsurerField, currentPriceField } from "../insurers";
import type { FieldConfig } from "../types";
import {
  BBR_GROUP,
  otherInfoField,
  propertyAddressField,
  ROOF_TYPES,
} from "./shared";

export const houseFields: readonly FieldConfig[] = [
  propertyAddressField("Husets adresse"),
  {
    type: "single-choice",
    name: "houseType",
    label: "Hvilken type hus?",
    layout: "grid",
    options: [
      { value: "detached", label: "Villa eller parcelhus" },
      { value: "terraced", label: "Række- eller dobbelthus" },
      { value: "farmhouse", label: "Landejendom" },
      { value: "former_farm", label: "Nedlagt landbrug" },
      { value: "other", label: "Andet" },
    ],
    autofill: { from: "address", lookup: "bbr-house-type" },
    autofillGroup: BBR_GROUP,
  },
  {
    type: "number",
    name: "livingArea",
    label: "Boligareal",
    description: "Står i BBR eller på din ejendomsvurdering.",
    placeholder: "Fx 140",
    min: 20,
    max: 2000,
    unit: "m²",
    autofill: { from: "address", lookup: "bbr-living-area" },
    autofillGroup: BBR_GROUP,
  },
  {
    type: "year",
    name: "buildYear",
    label: "Byggeår",
    placeholder: "Fx 1975",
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
  currentInsurerField(),
  currentPriceField(),
  otherInfoField(),
];
