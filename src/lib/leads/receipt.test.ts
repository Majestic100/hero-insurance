import { describe, expect, it } from "vitest";

import { buildReceiptEmail, receiptReference } from "./receipt";

const receipt = {
  reference: receiptReference("1b49d448-97d9-442c-9038-98bb20455900"),
  submittedAt: "2026-11-30T09:12:00.000Z",
  firstName: "Søren <b>",
  phone: "12345678",
  email: "soren@example.dk",
  insuranceTypes: ["car", "home_contents"],
};

describe("receipt", () => {
  it("makes a short reference from the submission id", () => {
    expect(receipt.reference).toBe("1B49D448");
  });

  it("keeps personal data out of the subject", () => {
    const email = buildReceiptEmail(receipt);
    expect(email.subject).toBe("Kvittering for din forespørgsel (ref. 1B49D448)");
  });

  it("lists the types, contact details and how to correct or withdraw", () => {
    const { text } = buildReceiptEmail(receipt);
    expect(text).toContain("Bilforsikring, Indboforsikring");
    expect(text).toContain("+45 12 34 56 78 og soren@example.dk");
    expect(text).toContain("30. november 2026");
    expect(text).toContain("trække dit samtykke tilbage");
  });

  it("escapes user input in the HTML", () => {
    const { html } = buildReceiptEmail(receipt);
    expect(html).toContain("Søren &lt;b&gt;");
    expect(html).not.toContain("Søren <b>");
  });
});
