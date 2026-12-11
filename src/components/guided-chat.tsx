"use client";

import { ArrowRightIcon, CheckIcon, MessageCircleMoreIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { INSURANCE_ICONS } from "@/components/insurance-icons";
import { LogoMonogram } from "@/components/logo";
import { HOME_FAQ } from "@/config/faq";
import {
  INSURANCE_TYPE_INFO,
  INSURANCE_TYPES,
  type InsuranceType,
} from "@/config/forms/insurance-types";
import { SITE } from "@/config/site";
import { PRESELECT_PARAM, SKIP_SELECTION_STEP, STEP_PARAM } from "@/lib/form/url-params";
import { cn } from "@/lib/utils";

type Message = { from: "us" | "user"; text: string };

/** The questions the chat can answer, with the homepage's wording. */
const QUESTIONS = HOME_FAQ.slice(0, 3);

const GREETING: Message[] = [
  { from: "us", text: "Hej! Hvad vil du have tilbud på? Du kan vælge flere." },
];

/**
 * A guided chat in the bottom right corner on computers (owner,
 * 2026-12-08): a round button with a speech bubble opens a short conversation
 * that asks which insurances the visitor wants offers on and then opens
 * the form with them chosen. It can also answer the first questions of the
 * homepage FAQ.
 *
 * Scripted, not a person: no face, no name of an employee and no "online"
 * status, since no one is answering (see docs/huskeliste.md for what a
 * real chat needs). Fixed texts only, so it never gives advice about which
 * insurance to choose (CLAUDE.md rule 7), and nothing typed is sent
 * anywhere.
 */
export function GuidedChat({ visible }: { visible: boolean }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>(GREETING);
  const [chosen, setChosen] = useState<InsuranceType[]>([]);
  const [done, setDone] = useState(false);
  const launcher = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const log = useRef<HTMLDivElement>(null);

  // Newest message in view.
  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight, behavior: "smooth" });
  }, [messages, done]);

  // Focus into the panel on open; Escape closes and returns focus.
  useEffect(() => {
    if (!open) return;
    panel.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        launcher.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const toggle = (type: InsuranceType) =>
    setChosen((current) =>
      current.includes(type) ? current.filter((t) => t !== type) : [...current, type],
    );

  const confirm = () => {
    const names = chosen.map((type) => INSURANCE_TYPE_INFO[type].shortLabel).join(", ");
    setMessages((current) => [
      ...current,
      { from: "user", text: names },
      {
        from: "us",
        text: "Tak. Resten klarer du i en kort formular på få minutter. Op til 3 forsikringsselskaber og formidlere giver dig derefter et tilbud.",
      },
    ]);
    setDone(true);
  };

  const ask = (question: string, answer: string) =>
    setMessages((current) => [...current, { from: "user", text: question }, { from: "us", text: answer }]);

  const restart = () => {
    setMessages(GREETING);
    setChosen([]);
    setDone(false);
  };

  const formHref = `/tilbud?${new URLSearchParams([
    [PRESELECT_PARAM, chosen.map((type) => INSURANCE_TYPE_INFO[type].slug).join(",")],
    [STEP_PARAM, SKIP_SELECTION_STEP],
  ])}`;
  const showLauncher = visible || open;

  return (
    <div className="fixed right-6 bottom-6 z-40 hidden flex-col items-end gap-4 md:flex">
      <div
        ref={panel}
        id="guidet-chat"
        role="dialog"
        aria-label={`Chat med ${SITE.name}`}
        tabIndex={-1}
        hidden={!open}
        className="flex max-h-[min(38rem,calc(100dvh-8rem))] w-96 flex-col overflow-hidden rounded-[28px] border bg-card shadow-2xl shadow-primary/25 outline-none"
      >
        <div className="flex items-center gap-3 bg-primary px-5 py-4 text-primary-foreground">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white">
            <LogoMonogram className="h-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-heading font-semibold">{SITE.name}</p>
            <p className="text-sm text-white/80">Få tilbud på få minutter</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              launcher.current?.focus();
            }}
            aria-label="Luk chat"
            className="flex size-9 shrink-0 items-center justify-center rounded-full hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-white focus-visible:ring-offset-primary focus-visible:outline-none"
          >
            <XIcon aria-hidden className="size-5" />
          </button>
        </div>

        <div ref={log} aria-live="polite" className="flex-1 space-y-3 overflow-y-auto bg-secondary/50 px-4 py-4">
          {messages.map((message, index) => (
            <p
              key={index}
              className={cn(
                "max-w-[85%] rounded-2xl px-4 py-2.5 text-sm",
                message.from === "us"
                  ? "rounded-bl-md bg-card text-foreground shadow-xs"
                  : "ml-auto rounded-br-md bg-primary text-primary-foreground",
              )}
            >
              {message.text}
            </p>
          ))}
        </div>

        <div className="border-t bg-card p-4">
          {done ? (
            <div className="space-y-2">
              <Link
                href={formHref}
                onClick={() => setOpen(false)}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-brand px-6 font-semibold text-primary-foreground transition-colors hover:bg-cta-hover active:bg-cta-pressed focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                Start formularen
                <ArrowRightIcon aria-hidden className="size-4" />
              </Link>
              <button
                type="button"
                onClick={restart}
                className="w-full text-sm font-medium text-brand underline underline-offset-4"
              >
                Vælg om
              </button>
            </div>
          ) : (
            <>
              <div role="group" aria-label="Vælg forsikringer" className="flex flex-wrap gap-2">
                {INSURANCE_TYPES.map((type) => {
                  const Icon = INSURANCE_ICONS[type];
                  const selected = chosen.includes(type);
                  return (
                    <button
                      key={type}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggle(type)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border-control px-3 text-sm font-medium transition-colors hover:border-brand aria-pressed:border-brand aria-pressed:bg-selected focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-ring focus-visible:outline-none"
                    >
                      {selected ? (
                        <CheckIcon aria-hidden className="size-4 text-brand" strokeWidth={3} />
                      ) : (
                        <Icon aria-hidden className="size-4 text-brand" />
                      )}
                      {INSURANCE_TYPE_INFO[type].shortLabel}
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={confirm}
                disabled={chosen.length === 0}
                className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-brand px-6 font-semibold text-primary-foreground transition-colors hover:bg-cta-hover active:bg-cta-pressed focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-40"
              >
                Videre
                <ArrowRightIcon aria-hidden className="size-4" />
              </button>
              <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1">
                {QUESTIONS.map(({ question, answer }) => (
                  <button
                    key={question}
                    type="button"
                    onClick={() => ask(question, answer)}
                    className="text-left text-sm text-brand underline underline-offset-4"
                  >
                    {question}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      <button
        ref={launcher}
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        aria-controls="guidet-chat"
        aria-label={open ? "Luk chat" : "Start chat"}
        inert={!showLauncher}
        className={cn(
          "flex size-16 items-center justify-center rounded-full bg-brand shadow-xl shadow-primary/30 ring-4 ring-white transition-all duration-300 ease-out hover:scale-105 focus-visible:ring-[6px] focus-visible:ring-ring focus-visible:outline-none motion-reduce:transition-none",
          showLauncher ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0",
        )}
      >
        {open ? (
          <XIcon aria-hidden className="size-7 text-white" />
        ) : (
          <MessageCircleMoreIcon aria-hidden className="size-8 text-white" />
        )}
      </button>
    </div>
  );
}
