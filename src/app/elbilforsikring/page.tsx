import { LandingPage, landingPageMetadata } from "@/components/marketing/landing-page";
import { ELECTRIC_CAR_PAGE } from "@/config/landing-pages";

export const metadata = landingPageMetadata(ELECTRIC_CAR_PAGE);

export default function ElectricCarInsurancePage() {
  return <LandingPage page={ELECTRIC_CAR_PAGE} />;
}
