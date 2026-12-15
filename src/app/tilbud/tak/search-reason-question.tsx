"use client";

import { CheckIcon, ChevronDownIcon, CircleAlertIcon } from "lucide-react";
import { useId, useState } from "react";

import { Button } from "@/components/ui/button";
import { SEARCH_REASON_OPTIONS } from "@/config/forms/steps/search-reason";

/**
 * "Hvad fik dig til at søge tilbud i dag?" after the lead is sent (owner,
 * 2026-12-15: off the contact step, so the form is shorter). Optional; the
 * answer is added to the same lead (POST /api/leads/search-reason).
 */
export function SearchReasonQuestion({ submissionId }: { submissionId: string }) {
  const id = useId();
  const [reason, setReason] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");

  async function send() {
    if (!reason) return;
    setState("sending");
    try {
      const response = await fetch("/api/leads/search-reason", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ submissionId, reason }),
      });
      setState(response.ok ? "done" : "error");
    } catch {
      setState("error");
    }
  }

  if (state === "done") {
    return (
      <p role="status" className="flex items-center gap-2 rounded-2xl border bg-card p-5 font-medium">
        <CheckIcon aria-hidden className="size-5 shrink-0 text-success" />
        Tak for dit svar.
      </p>
    );
  }

  return (
    <section aria-labelledby={`${id}-title`} className="rounded-2xl border bg-card p-5">
      <h2 id={`${id}-title`} className="font-semibold">
        Hvad fik dig til at søge tilbud i dag?{" "}
        <span className="font-normal text-muted-foreground">(valgfrit)</span>
      </h2>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <label htmlFor={`${id}-select`} className="sr-only">
            Vælg en grund
          </label>
          <select
            id={`${id}-select`}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            className="h-11 w-full appearance-none rounded-md border border-input bg-transparent px-3 pr-10 text-base shadow-xs outline-none hover:border-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <option value="">Vælg</option>
            {SEARCH_REASON_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDownIcon
            aria-hidden
            className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
        </div>
        <Button
          type="button"
          variant="cta"
          className="h-11 sm:px-6"
          disabled={!reason || state === "sending"}
          onClick={send}
        >
          {state === "sending" ? "Sender..." : "Send svar"}
        </Button>
      </div>
      {state === "error" && (
        <p role="alert" className="mt-2 flex items-start gap-2 text-sm font-medium text-destructive">
          <CircleAlertIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
          Vi kunne ikke gemme dit svar. Prøv igen om lidt.
        </p>
      )}
    </section>
  );
}
