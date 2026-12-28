import {
  Building2Icon,
  CaravanIcon,
  CarIcon,
  HeartHandshakeIcon,
  HeartPulseIcon,
  HouseIcon,
  KeyIcon,
  MotorbikeIcon,
  PawPrintIcon,
  PlaneIcon,
  SailboatIcon,
  SofaIcon,
  StethoscopeIcon,
  TreePineIcon,
  type LucideIcon,
} from "lucide-react";

import type { InsuranceType } from "@/config/forms/insurance-types";
import { APARTMENT_PAGE, LANDING_PAGE_LIST } from "@/config/landing-pages";

/** Icon per insurance type. Kept out of the config, which is plain data. */
export const INSURANCE_ICONS: Record<InsuranceType, LucideIcon> = {
  car: CarIcon,
  home_contents: SofaIcon,
  house: HouseIcon,
  accident_health: HeartPulseIcon,
  health: StethoscopeIcon,
  travel: PlaneIcon,
  holiday_home: TreePineIcon,
  motorcycle_atv_moped: MotorbikeIcon,
  boat: SailboatIcon,
  caravan: CaravanIcon,
  pet: PawPrintIcon,
  life: HeartHandshakeIcon,
  change_of_ownership: KeyIcon,
};

/**
 * Icon per landing page, by path. The apartment page stands next to home
 * contents in the menu, so it has its own.
 */
export const LANDING_PAGE_ICONS: Record<string, LucideIcon> = {
  ...Object.fromEntries(LANDING_PAGE_LIST.map((page) => [page.path, INSURANCE_ICONS[page.insuranceType]])),
  [APARTMENT_PAGE.path]: Building2Icon,
};
