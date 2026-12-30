"use client";

import { ArrowRightIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { ANNOUNCEMENT_COLLAPSED_EVENT } from "@/components/announcement-bar";
import { LANDING_PAGE_ICONS } from "@/components/insurance-icons";
import { Logo } from "@/components/logo";
import { QuoteLink } from "@/components/quote-link";
import { Button } from "@/components/ui/button";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { GUIDE_HUB } from "@/config/guides";
import {
  LANDING_PAGE_LIST,
  LANDING_PAGE_MENU,
  landingPageLabel,
  landingPageShortLabel,
} from "@/config/landing-pages";
import { SITE } from "@/config/site";
import { isLpPath } from "@/lib/lp/path";
import { isQuoteFreePath } from "@/lib/quote-free-pages";
import { cn } from "@/lib/utils";

/** Top-level links next to the "Forsikringer" menu. */
const NAV_LINKS = [
  { href: "/#saadan-virker-det", label: "Sådan virker det" },
  { href: GUIDE_HUB.path, label: GUIDE_HUB.label },
  { href: "/om-os", label: "Om os" },
  { href: "/kontakt", label: "Kontakt" },
] as const;

const INSURANCES = LANDING_PAGE_MENU.map((page) => ({
  href: page.path,
  label: landingPageLabel(page),
  shortLabel: landingPageShortLabel(page),
  Icon: LANDING_PAGE_ICONS[page.path],
}));

function Wordmark({ solid }: { solid: boolean }) {
  return (
    <Link
      href="/"
      className={cn(
        "flex min-h-11 shrink-0 items-center rounded-md transition-opacity hover:opacity-80 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
        solid ? "focus-visible:ring-white focus-visible:ring-offset-primary" : "focus-visible:ring-ring",
      )}
    >
      <Logo inverse={solid} className="h-10 sm:h-11" />
    </Link>
  );
}

/** Nav items on the solid blue bar: white text, light pill on hover/open. */
const ON_SOLID =
  "h-10 rounded-full bg-transparent px-4 text-white hover:bg-white/10 hover:text-white focus:bg-white/10 focus:text-white focus-visible:ring-white focus-visible:ring-offset-primary data-[state=open]:bg-white/15 data-[state=open]:text-white data-[state=open]:hover:bg-white/15 data-[state=open]:focus:bg-white/15 data-[active=true]:bg-white/15 data-[active=true]:text-white data-[active=true]:hover:bg-white/15 data-[active=true]:focus:bg-white/15";

/** The same on the clear bar: dark text, blue on hover, open or current
 *  (colour brief, 2026-12-09: menu links are --foreground). */
const ON_CLEAR =
  "h-10 rounded-full bg-transparent px-4 text-foreground hover:bg-brand/10 hover:text-brand focus:bg-brand/10 focus:text-brand data-[state=open]:bg-brand/10 data-[state=open]:text-brand data-[state=open]:hover:bg-brand/10 data-[state=open]:focus:bg-brand/10 data-[active=true]:bg-brand/10 data-[active=true]:text-brand data-[active=true]:hover:bg-brand/10 data-[active=true]:focus:bg-brand/10";

/** Keys that scroll the page; pressing one counts as the user scrolling. */
const SCROLL_KEYS = new Set(["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "]);

/**
 * Whether the header is hidden (owner, 2026-12-01): it hides as soon as the
 * user scrolls down and comes back only when the user scrolls up. Only the
 * user's own scrolling counts (wheel, touch, scroll keys): the form's
 * scroll to the top on "Næste" or a page change never brings it back.
 * `hiddenAtStart` (the form) keeps it hidden on arrival, also at the top.
 * Moves under 4 px are ignored, so it does not flicker. It only hides once
 * it reaches the page's headline (the first h1 in main) while scrolling
 * (owner, 2026-12-03), so a short scroll in the hero leaves no empty gap
 * and the header never covers the headline.
 */
function useHeaderScroll(
  routeKey: string,
  hiddenAtStart: boolean,
): { hidden: boolean; atTop: boolean } {
  const [state, setState] = useState({ routeKey, hidden: hiddenAtStart, atTop: true });
  // A new page starts in its own state (reset during render, not in an effect).
  if (state.routeKey !== routeKey) {
    setState({ routeKey, hidden: hiddenAtStart, atTop: true });
  }
  useEffect(() => {
    let lastY = window.scrollY;
    let lastInput = -Infinity;
    let touchStartY = 0;
    let frame = 0;
    const setHidden = (hidden: boolean) => setState((current) => ({ ...current, hidden }));
    // True once the header reaches the headline (or there is none): it
    // slides away just as it would start to cover the text.
    const pastHeadline = () => {
      const headline = document.querySelector("main h1");
      if (!headline) return true;
      const headerBottom = document.querySelector("header[data-hidden]")?.getBoundingClientRect().bottom ?? 0;
      return headline.getBoundingClientRect().top <= Math.max(headerBottom, 0);
    };
    const markInput = () => {
      lastInput = performance.now();
    };
    // A tap or click ends any scroll gesture: the jump to the top that a
    // click on "Næste" causes must not count as the user scrolling up.
    const endInput = () => {
      lastInput = -Infinity;
    };
    // At the very top the page cannot scroll further up, so no scroll event
    // comes; an upward gesture there brings the header back directly.
    const onWheel = (event: WheelEvent) => {
      markInput();
      if (event.deltaY < -4) setHidden(false);
    };
    const onTouchStart = (event: TouchEvent) => {
      touchStartY = event.touches[0]?.clientY ?? 0;
    };
    const onTouchMove = (event: TouchEvent) => {
      markInput();
      const dragDown = (event.touches[0]?.clientY ?? 0) - touchStartY;
      if (window.scrollY <= 0 && dragDown > 12) setHidden(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (!SCROLL_KEYS.has(event.key)) return;
      markInput();
      if (window.scrollY <= 0 && ["ArrowUp", "PageUp", "Home"].includes(event.key)) setHidden(false);
    };
    // Clear at the very top, solid once the page has scrolled (any scroll).
    const setAtTop = (atTop: boolean) =>
      setState((current) => (current.atTop === atTop ? current : { ...current, atTop }));
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      setAtTop(y <= 8);
      // 1.5 s covers the momentum after a flick on iPhone, so the header
      // slides away as the headline passes, not at the next touch. Taps
      // and clicks reset lastInput, so the form's scroll to the top still
      // never counts.
      if (performance.now() - lastInput > 1500) {
        // Not the user (the form scrolling to the top, a page change): ignore.
        lastY = y;
        return;
      }
      if (y > lastY + 4) {
        if (pastHeadline()) setHidden(true);
      } else if (y < lastY - 4) setHidden(false);
      else return; // too small to count: keep lastY until the move is clear
      lastY = y;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    // The announcement bar above collapsed and moved the page up: not the
    // visitor scrolling up, so the header must not slide back in.
    const onCollapsed = () => {
      lastY = window.scrollY;
    };
    setAtTop(window.scrollY <= 8);
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", endInput, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener(ANNOUNCEMENT_COLLAPSED_EVENT, onCollapsed);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", endInput);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener(ANNOUNCEMENT_COLLAPSED_EVENT, onCollapsed);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [routeKey]);
  return { hidden: state.hidden, atTop: state.atTop };
}

/**
 * Header on every page, after saphe.com (owner, 2026-12-01): a floating,
 * rounded bar. At the top of the page it is clear glass with dark text over
 * the hero; once the page scrolls it turns solid brand blue with white
 * text, and clear again back at the top. On phones it hides on scrolling
 * down and comes back on scrolling up (see useHeaderScroll); on tablets and
 * desktop it always stays. Desktop: a menu with
 * all insurances, the main links and "Få tilbud". Mobile: the menu in a
 * drawer behind a round burger button. Its height is `--header-h`
 * (globals.css), so a hero can slide under it.
 */

export function SiteHeader() {
  const pathname = usePathname();
  const inForm = pathname === "/tilbud" || pathname.startsWith("/tilbud/");
  // Already in the form, or a page about named insurers, which has no link to it.
  const showQuote = !inForm && !isQuoteFreePath(pathname);
  const { hidden, atTop } = useHeaderScroll(pathname, inForm);
  // Clear only at the top of pages with a light hero under the bar (the
  // homepage and the landing pages); every other page has the blue bar
  // throughout (owner, 2026-12-01).
  const hasHero = pathname === "/" || LANDING_PAGE_LIST.some((page) => page.path === pathname);
  const solid = !hasHero || !atTop;
  // No header at all in the form itself, so nothing pulls the user out of
  // the flow, not even the logo (owner, 2026-12-16). The thank-you page
  // keeps the full header.
  // The ad landing pages (/lp/...) have only the logo, no menu (owner,
  // 2026-12-30).
  if (pathname === "/tilbud" || isLpPath(pathname)) return null;

  return (
    // On phones (below 768 px) it slides out of view while scrolling down
    // and back on scrolling up; on tablets and desktop it always stays
    // (owner, 2026-12-01). It stays visible while a keyboard user is inside
    // it (:focus-visible). No backdrop blur on phones (owner, 2026-12-03:
    // it stuttered): blurring the page behind a moving bar is costly on
    // iPhone, so the bar is near-opaque there instead.
    <header
      data-hidden={hidden}
      className="sticky top-0 z-40 h-(--header-h) px-2 pt-2 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform max-md:data-[hidden=true]:not-has-[:focus-visible]:-translate-y-full motion-reduce:transition-none sm:px-4 lg:pt-4"
    >
      <div
        data-solid={solid}
        className={cn(
          "mx-auto flex h-16 w-full max-w-[calc(var(--container-page)+2rem)] items-center justify-between gap-3 rounded-[20px] border pr-2 pl-2 backdrop-blur-md transition-[background-color,border-color,color] duration-300 motion-reduce:transition-none max-md:backdrop-blur-none sm:pl-4 lg:pr-2",
          solid
            ? "border-white/15 bg-primary/95 text-white shadow-lg shadow-primary/15 supports-[backdrop-filter]:bg-primary/90 max-md:bg-primary"
            : "border-white/70 bg-white/45 text-foreground shadow-none max-md:bg-white/85",
        )}
      >
        <Wordmark solid={solid} />
        <DesktopNav pathname={pathname} solid={solid} showQuote={showQuote} />
        <div className="flex items-center gap-2">
          {/* Same header on every page (owner, 2026-12-01); only "Få tilbud"
              is left out in the form, where the user already is, and on the
              pages about named insurers. Answers survive leaving the form
              (draft). */}
          {showQuote && (
            <Button
              asChild
              size="lg"
              className={cn(
                // Outlined, not filled: the filled button on each screen is
                // the page's own (one primary action, layout rules).
                "hidden rounded-full border-2 font-semibold transition-colors sm:inline-flex",
                solid
                  ? "border-white bg-transparent text-white hover:bg-white/10 focus-visible:ring-white focus-visible:ring-offset-primary"
                  : "border-brand bg-transparent text-brand hover:bg-brand/10",
              )}
            >
              <QuoteLink href="/tilbud">
                Få tilbud
                <ArrowRightIcon aria-hidden />
              </QuoteLink>
            </Button>
          )}
          <MobileNav pathname={pathname} solid={solid} showQuote={showQuote} />
        </div>
      </div>
    </header>
  );
}

function DesktopNav({
  pathname,
  solid,
  showQuote,
}: {
  pathname: string;
  solid: boolean;
  showQuote: boolean;
}) {
  const item = solid ? ON_SOLID : ON_CLEAR;
  return (
    <NavigationMenu viewport={false} className="hidden lg:flex" aria-label="Hovedmenu">
      <NavigationMenuList className="gap-1 xl:gap-4">
        <NavigationMenuItem>
          <NavigationMenuTrigger className={item}>Forsikringer</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="grid w-[34rem] grid-cols-2 gap-1 p-2 lg:w-[44rem] lg:grid-cols-3">
              {INSURANCES.map(({ href, label, Icon }) => (
                <li key={href}>
                  <NavigationMenuLink asChild active={pathname === href}>
                    <Link href={href} className="flex-row items-center gap-3 px-3 py-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-secondary">
                        <Icon aria-hidden className="size-5 text-brand" />
                      </span>
                      <span className="font-medium text-foreground">{label}</span>
                    </Link>
                  </NavigationMenuLink>
                </li>
              ))}
            </ul>
            {showQuote && (
              <div className="m-2 mt-0 flex items-center justify-between gap-4 rounded-md bg-secondary px-4 py-3">
                <p className="text-sm text-foreground">
                  Vil du have tilbud på flere forsikringer på én gang?
                </p>
                <NavigationMenuLink asChild>
                  <QuoteLink
                    href="/tilbud"
                    className="flex-row items-center gap-1 font-semibold text-brand underline-offset-4 hover:underline"
                  >
                    Vælg flere
                    <ArrowRightIcon aria-hidden className="size-4 text-brand" />
                  </QuoteLink>
                </NavigationMenuLink>
              </div>
            )}
          </NavigationMenuContent>
        </NavigationMenuItem>
        {NAV_LINKS.map((link) => (
          <NavigationMenuItem key={link.href}>
            <NavigationMenuLink
              asChild
              active={pathname === link.href}
              className={cn(navigationMenuTriggerStyle(), item)}
            >
              <Link href={link.href}>{link.label}</Link>
            </NavigationMenuLink>
          </NavigationMenuItem>
        ))}
      </NavigationMenuList>
    </NavigationMenu>
  );
}

/** Three bold lines, as on saphe.com (lucide's MenuIcon is too thin). */
function BurgerIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-6" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round">
      <path d="M4.5 7h15M4.5 12h15M4.5 17h15" />
    </svg>
  );
}

/**
 * The menu in a drawer behind a round, ringed burger button (after
 * saphe.com). Phones and tablets only (below lg); desktop has the nav.
 */
function MobileNav({
  pathname,
  solid,
  showQuote,
}: {
  pathname: string;
  solid: boolean;
  showQuote: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className={cn(
            "size-11 rounded-full border-2 transition-colors lg:hidden",
            solid
              ? "border-white text-white hover:bg-white/10 hover:text-white focus-visible:ring-white focus-visible:ring-offset-primary"
              : "border-brand text-brand hover:bg-brand/10 hover:text-brand",
          )}
          aria-label="Åbn menu"
        >
          <BurgerIcon />
        </Button>
      </SheetTrigger>
      {/* Own close button (owner, 2026-12-07: check the menu for errors):
          shadcn's is a 16 px icon, below the 44 px tap target (rule 5).
          This one matches the burger. */}
      <SheetContent side="right" showCloseButton={false} className="w-full gap-0 overflow-y-auto sm:max-w-sm">
        <SheetHeader className="flex-row items-center justify-between gap-3 border-b py-3">
          <SheetTitle className="font-heading text-lg text-foreground">{SITE.name}</SheetTitle>
          <SheetDescription className="sr-only">Menu</SheetDescription>
          <SheetClose asChild>
            <Button
              variant="ghost"
              size="icon"
              className="size-11 shrink-0 rounded-full border-2 border-brand text-brand hover:bg-brand/10 hover:text-brand"
              aria-label="Luk menu"
            >
              <XIcon aria-hidden className="size-5" />
            </Button>
          </SheetClose>
        </SheetHeader>
        <nav aria-label="Menu" className="flex flex-1 flex-col gap-6 p-4">
          <div>
            <p className="mb-2 text-sm font-semibold text-muted-foreground">Forsikringer</p>
            <ul className="grid grid-cols-2 gap-2">
              {INSURANCES.map(({ href, shortLabel, Icon }) => (
                <li key={href}>
                  <SheetClose asChild>
                    <Link
                      href={href}
                      aria-current={pathname === href ? "page" : undefined}
                      className="flex h-full min-h-11 items-center gap-2 rounded-xl border border-border-control bg-card px-3 py-2 text-sm font-medium transition-colors hover:border-brand aria-[current=page]:border-brand aria-[current=page]:bg-selected"
                    >
                      <Icon aria-hidden className="size-4 shrink-0 text-brand" />
                      {shortLabel}
                    </Link>
                  </SheetClose>
                </li>
              ))}
            </ul>
          </div>
          <ul className="flex flex-col border-t pt-2">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <SheetClose asChild>
                  <Link
                    href={link.href}
                    aria-current={pathname === link.href ? "page" : undefined}
                    className="flex min-h-12 items-center border-b text-base font-medium transition-colors hover:text-brand aria-[current=page]:text-brand aria-[current=page]:underline aria-[current=page]:underline-offset-4"
                  >
                    {link.label}
                  </Link>
                </SheetClose>
              </li>
            ))}
          </ul>
          {/* Stays at the bottom of the screen, also on small phones
              where the menu scrolls (320x568: it was below the fold). */}
          {showQuote && (
            <div className="sticky bottom-0 -mx-4 mt-auto -mb-4 border-t bg-background px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <SheetClose asChild>
                <Button asChild variant="cta" size="lg" className="w-full">
                  <QuoteLink href="/tilbud">
                    Få tilbud
                    <ArrowRightIcon aria-hidden />
                  </QuoteLink>
                </Button>
              </SheetClose>
            </div>
          )}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
