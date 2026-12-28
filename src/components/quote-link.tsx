"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ComponentProps } from "react";

/**
 * A link to the quote form. An ordinary <Link> fetches the page behind it as
 * soon as it is on screen, and the form's code is by far the largest on the
 * site (about 80 KB), so every content page paid for it. This one waits for
 * the first sign that the visitor is on the way there: the finger or the
 * pointer on the link, or keyboard focus.
 */
export function QuoteLink({
  href,
  onMouseEnter,
  onTouchStart,
  onFocus,
  ...props
}: Omit<ComponentProps<typeof Link>, "href" | "prefetch"> & { href: string }) {
  const router = useRouter();
  const warmUp = () => router.prefetch(href);
  return (
    <Link
      {...props}
      href={href}
      prefetch={false}
      onMouseEnter={(event) => {
        warmUp();
        onMouseEnter?.(event);
      }}
      onTouchStart={(event) => {
        warmUp();
        onTouchStart?.(event);
      }}
      onFocus={(event) => {
        warmUp();
        onFocus?.(event);
      }}
    />
  );
}
