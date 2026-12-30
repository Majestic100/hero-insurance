import { describe, expect, it } from "vitest";

import { formConfig } from "@/config/forms";
import { buildConsentProof, cleanPageUrl, shownConsentVersions } from "./consent-proof";
import { toLeadPayload } from "./to-payload";

const payload = toLeadPayload(
  formConfig,
  { fullName: "Test Person", consentPartnerContact: true, consentMarketing: false },
  "11111111-1111-4111-8111-111111111111",
);

function build(request: Parameters<typeof buildConsentProof>[0]["request"]) {
  return buildConsentProof({
    payload,
    request,
    recipients: ["Alpha"],
    partnerList: ["Alpha", "Beta"],
    siteVersion: "abc123",
    now: new Date("2026-12-30T19:00:00Z"),
  });
}

describe("buildConsentProof", () => {
  it("records when, where, what was shown and who received it", () => {
    const proof = build({
      ipAddress: "203.0.113.7",
      userAgent: "Browser",
      pageUrl: "https://blivgodtforsikret.dk/lp/bil?plade=AB12345&fbclid=x#top",
      shownVersions: shownConsentVersions(),
    });
    expect(proof).toMatchObject({
      given_at: "2026-12-30T19:00:00.000Z",
      ip_address: "203.0.113.7",
      user_agent: "Browser",
      page_url: "https://blivgodtforsikret.dk/lp/bil",
      site_version: "abc123",
      recipients: ["Alpha"],
      partner_list: ["Alpha", "Beta"],
    });
    const [partner, marketing] = proof.consents;
    expect(partner).toMatchObject({
      type: "partner_contact",
      granted: true,
      short_text: "Ja tak, kontakt mig med tilbud.",
      link: "/partnere",
    });
    expect(partner.text).toContain("Jeg giver samtykke til");
    expect(partner.version_shown).toBe(partner.version);
    // An unticked consent is documented as declined; a hidden one is left out.
    expect(marketing).toMatchObject({ type: "marketing", granted: false, short_text: null });
    expect(proof.consents).toHaveLength(2);
  });

  it("shows when the page was older than the text, and never guesses", () => {
    const old = build({ shownVersions: { consentPartnerContact: "2026-01-01.1" } });
    expect(old.consents[0].version_shown).toBe("2026-01-01.1");
    expect(old.consents[0].version).not.toBe("2026-01-01.1");
    expect(old).toMatchObject({ ip_address: null, user_agent: null, page_url: null });
    for (const shownVersions of [undefined, null, "x", { consentPartnerContact: 5 }]) {
      expect(build({ shownVersions }).consents[0].version_shown).toBeNull();
    }
  });
});

describe("cleanPageUrl", () => {
  it("rejects what is not a url", () => {
    expect(cleanPageUrl("nonsense")).toBeNull();
    expect(cleanPageUrl(undefined)).toBeNull();
  });
});
