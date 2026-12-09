import { timingSafeEqual } from "node:crypto";

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { formConfig } from "@/config/forms";
import { getSupabaseServerClient } from "@/lib/db/server";
import { getStatsKey } from "@/lib/env/server";
import { buildFunnelReport, type FunnelRow } from "@/lib/funnel/report";

/**
 * /intern/tragt?key=<STATS_KEY>: the cookieless step counter of the quote
 * form (src/lib/tracking/funnel.ts) for the owner. Anonymous counts only,
 * but not public: without the right key the page is a 404. Not indexed,
 * and no referrer, so the key never leaves the page.
 */
export const metadata: Metadata = {
  title: "Tragt (internt)",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

const PERIODS = [7, 30, 90] as const;
const MAX_ROWS = 20_000;

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function keyMatches(given: string | undefined) {
  const expected = getStatsKey();
  if (!expected || !given) return false;
  const a = Buffer.from(expected);
  const b = Buffer.from(given);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** The first day of the period, as a date in Danish time. */
function sinceDate(days: number) {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" }).format(new Date());
  const date = new Date(`${today}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() - (days - 1));
  return date.toISOString().slice(0, 10);
}

const percent = (value: number | undefined) =>
  value === undefined ? "-" : `${(value * 100).toLocaleString("da-DK", { maximumFractionDigits: 1 })} %`;
const number = (value: number) => value.toLocaleString("da-DK");

export default function FunnelPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8">
      <Suspense fallback={<p className="text-muted-foreground">Henter tal ...</p>}>
        <FunnelReportView searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function FunnelReportView({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  const params = await searchParams;
  const key = first(params.key);
  if (!keyMatches(key)) notFound();

  const requested = Number(first(params.dage));
  const days = (PERIODS as readonly number[]).includes(requested) ? requested : 30;
  const campaign = first(params.kampagne);
  const since = sinceDate(days);

  let rows: FunnelRow[] | undefined;
  try {
    let query = getSupabaseServerClient()
      .from("funnel_step_counts")
      .select("step_id, event, utm_campaign, count")
      .gte("day", since)
      .limit(MAX_ROWS);
    if (campaign !== undefined) query = query.eq("utm_campaign", campaign);
    const { data, error } = await query;
    if (error) console.error("funnel_report_failed", error.code);
    else rows = data;
  } catch (error) {
    console.error("funnel_report_failed", error instanceof Error ? error.message : "unknown");
  }

  if (!rows) {
    return <p className="text-destructive">Tallene kunne ikke hentes. Prøv igen om lidt.</p>;
  }

  const report = buildFunnelReport(rows, formConfig.steps);
  const href = (changes: Record<string, string | undefined>) => {
    const next = new URLSearchParams({ key: key as string, dage: String(days) });
    if (campaign !== undefined) next.set("kampagne", campaign);
    for (const [name, value] of Object.entries(changes)) {
      if (value === undefined) next.delete(name);
      else next.set(name, value);
    }
    return `?${next.toString()}`;
  };

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold">Tilbudsformularen: frafald pr. trin</h1>
        <p className="text-muted-foreground text-sm">
          Anonyme tællinger for alle besøgende, også dem der afviser cookies. Hvert trin tælles én
          gang pr. besøg på siden; en genindlæsning tæller igen. Dage regnes i dansk tid, fra{" "}
          {since}.
          {campaign !== undefined && (
            <>
              {" "}
              Kun kampagnen <strong>{campaign || "(ingen kampagne)"}</strong>.{" "}
              <Link className="text-brand underline" href={href({ kampagne: undefined })}>
                Vis alle
              </Link>
            </>
          )}
        </p>
        <nav className="flex gap-4 text-sm" aria-label="Periode">
          {PERIODS.map((period) => (
            <Link
              key={period}
              href={href({ dage: String(period) })}
              className={period === days ? "font-semibold" : "text-brand underline"}
              aria-current={period === days ? "page" : undefined}
            >
              {period} dage
            </Link>
          ))}
        </nav>
      </header>

      <section className="grid grid-cols-3 gap-3">
        <Stat label="Startet" value={number(report.starts)} />
        <Stat label="Sendt" value={number(report.submitted)} />
        <Stat label="Startet til sendt" value={percent(report.conversion)} />
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Trin</h2>
        <p className="text-muted-foreground text-sm">
          Forsikringstrinnene vises kun for dem, der har valgt typen, så deres andel er også, hvor
          mange der valgte den. Startet her: besøg, der begyndte på trinnet (fra forsiden springes
          valget over).
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left">
                <th className="py-2 pr-3 font-medium">Trin</th>
                <th className="py-2 pr-3 text-right font-medium">Startet her</th>
                <th className="py-2 pr-3 text-right font-medium">Vist</th>
                <th className="py-2 text-right font-medium">Andel af startede</th>
              </tr>
            </thead>
            <tbody>
              {report.steps.map((step) => (
                <tr key={step.stepId} className="border-b">
                  <td className="py-2 pr-3">{step.title}</td>
                  <td className="py-2 pr-3 text-right tabular-nums">{number(step.starts)}</td>
                  <td className="py-2 pr-3 text-right tabular-nums">{number(step.views)}</td>
                  <td className="py-2 text-right tabular-nums">{percent(step.shareOfStarts)}</td>
                </tr>
              ))}
              <tr>
                <td className="py-2 pr-3 font-medium">Sendt</td>
                <td className="py-2 pr-3" />
                <td className="py-2 pr-3 text-right tabular-nums">{number(report.submitted)}</td>
                <td className="py-2 text-right tabular-nums">{percent(report.conversion)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {campaign === undefined && report.campaigns.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-lg font-semibold">Pr. kampagne (utm_campaign)</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left">
                  <th className="py-2 pr-3 font-medium">Kampagne</th>
                  <th className="py-2 pr-3 text-right font-medium">Startet</th>
                  <th className="py-2 pr-3 text-right font-medium">Sendt</th>
                  <th className="py-2 text-right font-medium">Startet til sendt</th>
                </tr>
              </thead>
              <tbody>
                {report.campaigns.map((row) => (
                  <tr key={row.campaign} className="border-b">
                    <td className="py-2 pr-3">
                      <Link className="text-brand underline" href={href({ kampagne: row.campaign })}>
                        {row.campaign || "(ingen kampagne)"}
                      </Link>
                    </td>
                    <td className="py-2 pr-3 text-right tabular-nums">{number(row.starts)}</td>
                    <td className="py-2 pr-3 text-right tabular-nums">{number(row.submitted)}</td>
                    <td className="py-2 text-right tabular-nums">{percent(row.conversion)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border p-3">
      <div className="text-muted-foreground text-xs">{label}</div>
      <div className="text-xl font-semibold tabular-nums">{value}</div>
    </div>
  );
}
