import type { FaqItem } from "@/components/marketing/faq-list";

/** Below the three steps: who gets the request. */
export const REQUEST_NOTE =
  "Din forespørgsel går til de forsikringsselskaber og formidlere, du giver samtykke til. Se, [hvem der kan give dig tilbud](/partnere).";

/** Who gets the request, in the wording of the homepage. */
const WHO_CONTACTS_ME_ANSWER =
  "De forsikringsselskaber og forsikringsformidlere, du giver samtykke til, kontakter dig på telefon eller e-mail med et tilbud. Vi sender ikke din forespørgsel til andre.";

/** The same answer on every guide and landing page that asks. */
export const FREE_FAQ: FaqItem = {
  question: "Koster det noget at få tilbud?",
  answer:
    "Nej. Det er gratis og uforpligtende. Du udfylder én formular og får tilbud. Du bestemmer selv, om du vil tage imod et af dem.",
};

export const CONTACT_FAQ: FaqItem = {
  question: "Hvem kontakter mig, når jeg har bedt om tilbud?",
  answer: WHO_CONTACTS_ME_ANSWER,
};

/**
 * Questions and answers on the homepage, also used by the guided chat
 * (one wording for both). Copy reviewed by the owner and legal
 * (docs/huskeliste.md): only claims we can document.
 */
export const HOME_FAQ: FaqItem[] = [
  {
    question: "Koster det noget?",
    answer:
      "Nej. Det er gratis for dig og helt uforpligtende. Du bestemmer selv, om du vil tage imod et tilbud.",
  },
  {
    question: "Hvem kontakter mig?",
    answer: WHO_CONTACTS_ME_ANSWER,
  },
  {
    question: "Hvilke oplysninger skal jeg give?",
    answer:
      "Kun det, selskaberne skal bruge for at give en pris: fx din adresse, dit fødselsår og oplysninger om bilen eller boligen. Vi spørger aldrig om dit helbred.",
  },
  {
    question: "Hvad sker der med mine oplysninger?",
    answer:
      "Vi gemmer dem i EU og sender dem kun til de selskaber, du giver samtykke til. Har du sagt ja til marketingcookies, sender vi også dine kontaktoplysninger i hashet form til Meta, så vi kan måle vores annoncer. Du kan læse mere i vores privatlivspolitik.",
  },
];
