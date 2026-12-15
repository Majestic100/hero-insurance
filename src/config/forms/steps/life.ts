import { currentInsurerField, currentPriceField } from "../insurers";
import type { FieldConfig } from "../types";
import { otherInfoField } from "./shared";

/**
 * No health or smoking questions on purpose: that is health data, a special
 * category under GDPR (art. 9). The partner asks for it with the right consent.
 */
export const lifeFields: readonly FieldConfig[] = [
  {
    // Bands with "Ved ikke" instead of a free amount: required, but easy to
    // answer (owner, 2026-12-15). Age comes from the birth year on the
    // contact step, so it is not asked here.
    type: "single-choice",
    name: "payout",
    label: "Hvor stort et beløb skal udbetales?",
    description: "Udbetales til dine efterladte, hvis du dør.",
    layout: "grid",
    options: [
      { value: "under_500k", label: "Under 500.000 kr." },
      { value: "500k_1m", label: "500.000 til 1 mio. kr." },
      { value: "1m_2m", label: "1 til 2 mio. kr." },
      { value: "2m_3m", label: "2 til 3 mio. kr." },
      { value: "over_3m", label: "Over 3 mio. kr." },
      { value: "unknown", label: "Ved ikke" },
    ],
  },
  {
    type: "single-choice",
    name: "purpose",
    label: "Hvad skal forsikringen sikre?",
    options: [
      { value: "family", label: "Min familie" },
      { value: "mortgage", label: "Mit boliglån" },
      { value: "other", label: "Andet" },
    ],
  },
  {
    type: "select",
    name: "industry",
    label: "Hvilken branche arbejder du i?",
    description: "Nogle selskaber prissætter efter branche.",
    optional: true,
    placeholder: "Vælg branche",
    options: [
      { value: "agriculture", label: "Landbrug, skovbrug og fiskeri" },
      { value: "manufacturing", label: "Industri og fremstilling" },
      { value: "construction", label: "Bygge og anlæg" },
      { value: "retail", label: "Handel og detail" },
      { value: "transport", label: "Transport og logistik" },
      { value: "hospitality", label: "Hotel og restauration" },
      { value: "it", label: "IT og kommunikation" },
      { value: "finance", label: "Finans og forsikring" },
      { value: "real_estate", label: "Ejendomme og udlejning" },
      { value: "consulting", label: "Rådgivning og videnskab" },
      { value: "administration", label: "Administration og service" },
      { value: "public", label: "Offentlig forvaltning" },
      { value: "education", label: "Undervisning" },
      { value: "healthcare", label: "Sundhed og omsorg" },
      { value: "culture", label: "Kultur, fritid og sport" },
      { value: "utilities", label: "Energi, forsyning og havne" },
      { value: "security", label: "Politi, forsvar og sikkerhed" },
      { value: "childcare", label: "Pædagogisk arbejde" },
      { value: "student", label: "Under uddannelse" },
      { value: "other", label: "Anden branche" },
      { value: "unknown", label: "Ved ikke" },
    ],
  },
  currentInsurerField(),
  currentPriceField(),
  otherInfoField(),
];
