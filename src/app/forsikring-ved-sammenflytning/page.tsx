import { LifeEventPage, lifeEventMetadata } from "@/components/marketing/life-event-page";
import { MOVING_IN_TOGETHER } from "@/config/life-events";

export const metadata = lifeEventMetadata(MOVING_IN_TOGETHER);

export default function MovingInTogetherPage() {
  return <LifeEventPage page={MOVING_IN_TOGETHER} />;
}
