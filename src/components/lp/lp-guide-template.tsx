import { KfstSourceNote } from "@/components/marketing/source-note";
import { SITE } from "@/config/site";
import type { LpGuide } from "@/config/lp-guides";
import { Logo } from "@/components/logo";
import { LpFlow } from "./lp-flow";

function Blocks({ blocks }: { blocks: LpGuide["blocks"] }) {
  return blocks.map(({ title, text }) => (
    <section key={title} className="mt-8">
      <h2 className="font-heading text-xl font-semibold tracking-tight text-balance sm:text-2xl">
        {title}
      </h2>
      <p className="mt-2 text-lg leading-relaxed">{text}</p>
    </section>
  ));
}

/**
 * The one template for the advertorials (/lp/guide/<slug>). The article is
 * the flow's first screen: a start field opens the questions in its place.
 */
export function LpGuideTemplate({ guide }: { guide: LpGuide }) {
  const { page, blocks, startAfter, middleTitle, endTitle, usesKfst } = guide;
  return (
    <main className="mx-auto flex w-full max-w-[calc(var(--container-form)+2*var(--space-page))] flex-1 flex-col px-page pt-3 sm:pt-6">
      <Logo className="h-9 self-start sm:h-11" />
      <LpFlow
        page={page}
        article={{
          // Advertising must say so (markedsføringsloven § 6, stk. 4).
          label: `Annonce fra ${SITE.name}`,
          beforeStart: <Blocks blocks={blocks.slice(0, startAfter)} />,
          afterStart: (
            <>
              <Blocks blocks={blocks.slice(startAfter)} />
              {usesKfst && <KfstSourceNote className="mt-6 text-sm text-muted-foreground" />}
            </>
          ),
          middleTitle,
          endTitle,
        }}
      />
    </main>
  );
}
