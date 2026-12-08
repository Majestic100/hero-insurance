import { LifeEventPage, lifeEventMetadata } from "@/components/marketing/life-event-page";
import { BOUGHT_HOME } from "@/config/life-events";

export const metadata = lifeEventMetadata(BOUGHT_HOME);

export default function BoughtHomePage() {
  return <LifeEventPage page={BOUGHT_HOME} />;
}
