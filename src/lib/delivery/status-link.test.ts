import { describe, expect, it } from "vitest";

import {
  buildStatusLinks,
  cleanNote,
  createStatusToken,
  findStatusChoice,
  STATUS_CHOICES,
  verifyStatusToken,
} from "./status-link";

const SECRET = "x".repeat(40);
const ID = "1b49d448-97d9-442c-9038-98bb20455900";

describe("status links", () => {
  it("round-trips a token", () => {
    const token = createStatusToken(SECRET, ID);
    expect(token.startsWith(`${ID}.`)).toBe(true);
    expect(verifyStatusToken(SECRET, token)).toBe(ID);
  });

  it("rejects forged, tampered and malformed tokens", () => {
    const token = createStatusToken(SECRET, ID);
    const otherId = "2b49d448-97d9-442c-9038-98bb20455900";
    expect(verifyStatusToken("y".repeat(40), token)).toBeNull();
    expect(verifyStatusToken(SECRET, token.replace(ID, otherId))).toBeNull();
    expect(verifyStatusToken(SECRET, `${token}x`)).toBeNull();
    expect(verifyStatusToken(SECRET, `${token}.x`)).toBeNull();
    expect(verifyStatusToken(SECRET, ID)).toBeNull();
    expect(verifyStatusToken(SECRET, "")).toBeNull();
    expect(verifyStatusToken(SECRET, undefined)).toBeNull();
    expect(verifyStatusToken(SECRET, `not-a-uuid.${token.split(".")[1]}`)).toBeNull();
  });

  it("builds one link per choice, with no personal data", () => {
    const links = buildStatusLinks(SECRET, "https://example.dk", ID);
    expect(links.map((link) => link.label)).toEqual([
      "Kontaktet",
      "Tilbud givet",
      "Solgt",
      "Dårligt lead",
    ]);
    for (const [index, link] of links.entries()) {
      const url = new URL(link.url);
      expect(url.pathname).toBe("/partner/status");
      expect(url.searchParams.get("t")).toBe(createStatusToken(SECRET, ID));
      expect(url.searchParams.get("valg")).toBe(STATUS_CHOICES[index].choice);
    }
  });

  it("maps choices to outcome statuses", () => {
    expect(findStatusChoice("tilbud")?.status).toBe("quoted");
    expect(findStatusChoice("daarligt")?.status).toBe("invalid");
    expect(findStatusChoice("quoted")).toBeUndefined();
    expect(findStatusChoice(null)).toBeUndefined();
  });

  it("cleans the note", () => {
    expect(cleanNote("  forkert \n nummer ")).toBe("forkert nummer");
    expect(cleanNote("   ")).toBeNull();
    expect(cleanNote(42)).toBeNull();
    expect(cleanNote("a".repeat(600))).toHaveLength(500);
  });
});
