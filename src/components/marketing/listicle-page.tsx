import { ArrowRightIcon, CheckIcon, NewspaperIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { AllGuidesLink } from "@/components/marketing/all-guides-link";
import { Breadcrumbs } from "@/components/marketing/breadcrumbs";
import { EDITORIAL_HREF } from "@/components/marketing/byline";
import { KfstSourceNote } from "@/components/marketing/source-note";
import { JsonLd } from "@/components/seo/json-ld";
import { Button } from "@/components/ui/button";
import { GUIDE_HUB } from "@/config/guides";
import type { ListicleContent } from "@/config/listicles";
import { SITE } from "@/config/site";
import { quoteFormHref } from "@/lib/form/url-params";
import { guideSchema } from "@/lib/seo/structured-data";

/**
 * What a visitor gets out of using the site, shown in the offer box at the
 * end of every listicle. Only things that are always true: the site is new,
 * so no user counts, ratings or testimonials (markedsføringsloven), and no
 * advice or rankings (CLAUDE.md rule 7).
 */
const VALUE_POINTS = [
  {
    title: "Én formular i stedet for at ringe rundt",
    text: "Vælg alle de forsikringer, du vil have tilbud på, og udfyld det hele ét sted.",
  },
  {
    title: "Op til 3 tilbud",
    text: "Forsikringsselskaber og formidlere kontakter dig med et tilbud ud fra dine svar.",
  },
  {
    title: "Mindre at skrive",
    text: "Vi henter data om din bolig og din bil i de offentlige registre, når du skriver adressen eller nummerpladen.",
  },
  {
    title: "Gratis, og du bestemmer",
    text: "Det koster ikke noget, og du vælger selv, om du vil tage imod et af tilbuddene.",
  },
];

/**
 * Listicle in the advertorial format the owner pointed to (2026-12-08):
 * byline, a summary box, then per point an optional image, a numbered
 * heading, short text and an inline link to the form, and an offer box at
 * the end. Left out on purpose: countdowns, stock and "sale" urgency and a
 * named author with a photo, which would be invented here.
 */
export function ListiclePage({ content }: { content: ListicleContent }) {
  const formHref = quoteFormHref(content.types);
  return (
    <main className="flex-1">
      {/* Wider on laptops and desktops (owner, 2026-12-09): images and boxes
          use the full 896px, running text stays at max-w-3xl and 18px, about
          75 characters a line. */}
      <article className="mx-auto w-full max-w-4xl px-4 py-12 sm:py-16">
        {/* Only the page search engines index; the ad pages lead one way, to the form. */}
        {content.indexed && (
          <>
            <JsonLd
              data={guideSchema({
                path: content.path,
                headline: content.heading,
                description: content.metaDescription,
                image: content.shareImage,
                updated: content.updated,
              })}
            />
            <Breadcrumbs crumbs={[GUIDE_HUB, { path: content.path, label: "Tid til nye tilbud?" }]} className="mb-4" />
          </>
        )}

        {/* Byline: the site's own editors, no invented author. */}
        <div className="flex items-center gap-3 text-sm">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-foreground">
            <NewspaperIcon aria-hidden className="size-5" />
          </span>
          <div>
            <p className="font-semibold">
              {/* The ad pages lead one way, to the form: no link there. */}
              {content.indexed ? (
                <Link href={EDITORIAL_HREF} className="underline underline-offset-4 hover:text-brand">
                  Redaktionen hos {SITE.name}
                </Link>
              ) : (
                <>Redaktionen hos {SITE.name}</>
              )}
            </p>
            <p className="text-muted-foreground">
              Sidst opdateret {content.updated} · {content.readMinutes} minutters læsning
            </p>
          </div>
        </div>

        <h1 className="mt-6 max-w-3xl font-heading text-3xl leading-[1.15] font-semibold tracking-tight text-balance sm:text-4xl lg:text-5xl">
          {content.heading}
        </h1>

        <aside
          aria-label="Kort fortalt"
          className="mt-6 rounded-2xl border-l-4 border-foreground bg-secondary p-6 sm:p-6 md:text-lg"
        >
          <p className="font-semibold">Kort fortalt</p>
          <ul className="mt-3 space-y-2">
            {content.summary.map((point, i) => (
              <li key={i} className="flex gap-2">
                <CheckIcon aria-hidden className="mt-1 size-4 shrink-0 text-foreground" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </aside>

        <p className="mt-6 max-w-3xl text-lg text-muted-foreground md:text-xl">
          {content.intro}
        </p>

        <ol className="mt-12 space-y-16">
          {content.items.map(({ title, text, image, cta }, index) => (
            <li key={title}>
              {image && (
                <Image
                  src={image.src}
                  alt={image.alt}
                  width={1024}
                  height={576}
                  sizes="(min-width: 896px) 864px, 100vw"
                  priority={index === 0}
                  className="mb-6 aspect-[16/9] w-full rounded-2xl object-cover"
                />
              )}
              <h2 className="max-w-3xl font-heading text-2xl leading-[1.2] font-semibold tracking-tight md:text-3xl">
                {index + 1}. {title}
              </h2>
              <p className="mt-3 max-w-3xl md:text-lg">{text}</p>
              {cta && (
                <p className="mt-3">
                  <Link
                    href={quoteFormHref(cta.types ?? content.types)}
                    className="inline-flex min-h-11 items-center gap-2 font-semibold text-brand underline underline-offset-4 md:text-lg"
                  >
                    <span aria-hidden>👉</span>
                    {cta.label}
                  </Link>
                </p>
              )}
            </li>
          ))}
        </ol>

        {/* The offer box at the end, without fake urgency or social
            proof: everything on it is always true. */}
        <section
          aria-labelledby="faa-tilbud"
          className="mt-16 rounded-[28px] border-2 border-foreground bg-card p-6 sm:p-8"
        >
          <h2
            id="faa-tilbud"
            className="font-heading text-2xl leading-[1.2] font-semibold tracking-tight sm:text-3xl"
          >
            {content.offerTitle}
          </h2>
          <ul className="mt-6 grid gap-4 md:grid-cols-2 md:gap-x-8">
            {VALUE_POINTS.map((point) => (
              <li key={point.title} className="flex gap-3">
                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-secondary text-foreground">
                  <CheckIcon aria-hidden className="size-4" />
                </span>
                <span>
                  <strong>{point.title}.</strong>{" "}
                  <span className="text-muted-foreground">{point.text}</span>
                </span>
              </li>
            ))}
          </ul>
          <Button
            asChild
            size="lg"
            variant="cta"
            className="mt-8 w-full sm:w-auto"
          >
            <Link href={formHref}>
              {content.offerButton}
              <ArrowRightIcon aria-hidden />
            </Link>
          </Button>
          <p className="mt-6 text-sm text-muted-foreground">
            Vi giver ikke råd om, hvilken forsikring du skal vælge. Tilbuddene
            kommer fra selskaberne, og du bestemmer selv.
            {content.readMore && (
              <>
                {" "}
                Læs også:{" "}
                <Link href={content.readMore.href} className="underline underline-offset-4">
                  {content.readMore.label}
                </Link>
                .
              </>
            )}
          </p>
        </section>

        {content.usesKfst && <KfstSourceNote className="mt-8 text-sm text-muted-foreground" />}
        {content.sources.length > 0 && (
          <div className="mt-4 text-sm text-muted-foreground">
            <p>{content.usesKfst ? "Øvrige kilder:" : "Kilder:"}</p>
            <ul className="mt-1 space-y-1">
              {content.sources.map((source) => (
                <li key={source.href}>
                  <a
                    href={source.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-4"
                  >
                    {source.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
        {content.indexed && <AllGuidesLink className="mt-8" />}
      </article>
    </main>
  );
}
