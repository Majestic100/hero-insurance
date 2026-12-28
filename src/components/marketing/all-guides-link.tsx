import Link from "next/link";

import { GUIDE_HUB } from "@/config/guides";

/** At the bottom of every guide and life-event page: back to the overview. */
export function AllGuidesLink({ className }: { className?: string }) {
  return (
    <p className={className}>
      <Link
        href={GUIDE_HUB.path}
        className="inline-flex min-h-11 items-center font-medium text-brand underline underline-offset-4"
      >
        Se alle guides om forsikring
      </Link>
    </p>
  );
}
