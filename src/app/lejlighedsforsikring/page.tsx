import { LandingPage, landingPageMetadata } from "@/components/marketing/landing-page";
import { APARTMENT_PAGE } from "@/config/landing-pages";

export const metadata = landingPageMetadata(APARTMENT_PAGE);

export default function ApartmentInsurancePage() {
  return <LandingPage page={APARTMENT_PAGE} />;
}
