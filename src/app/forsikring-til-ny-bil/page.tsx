import { LifeEventPage, lifeEventMetadata } from "@/components/marketing/life-event-page";
import { NEW_CAR } from "@/config/life-events";

export const metadata = lifeEventMetadata(NEW_CAR);

export default function NewCarPage() {
  return <LifeEventPage page={NEW_CAR} />;
}
