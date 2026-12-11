import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  after: vi.fn(),
  submitLead: vi.fn(),
  sendLeadReceipt: vi.fn(),
  sendMetaLeadEvent: vi.fn(),
}));

vi.mock("botid/server", () => ({ checkBotId: async () => ({ isBot: false }) }));
vi.mock("next/server", () => ({ after: mocks.after }));
vi.mock("@/lib/leads/submit-lead", () => ({ submitLead: mocks.submitLead }));
vi.mock("@/lib/leads/send-receipt", () => ({
  canSendReceipt: () => true,
  sendLeadReceipt: mocks.sendLeadReceipt,
}));
vi.mock("@/lib/tracking/meta-capi", () => ({ sendMetaLeadEvent: mocks.sendMetaLeadEvent }));
vi.mock("@/lib/delivery/deliver", () => ({ processDeliveries: vi.fn() }));
vi.mock("@/lib/integrations/ghl/sync", () => ({ syncLeadsToGhl: vi.fn() }));

import { CONSENT_COOKIE, serializeConsent } from "@/lib/tracking/consent";

import { POST } from "./route";

const lead = {
  email: "test@example.com",
  phone: "12345678",
  firstName: "Test",
  lastName: "Person",
  postalCode: "8000",
  city: "Aarhus C",
  insuranceTypes: ["car"],
  valueDkk: 500,
};

function request() {
  return new Request("https://blivgodtforsikret.dk/api/leads", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      // Marketing consent, so the Meta event would be sent.
      cookie: `${CONSENT_COOKIE}=${serializeConsent({ marketing: true, statistics: false })}`,
    },
    body: JSON.stringify({ submissionId: crypto.randomUUID(), values: {} }),
  });
}

describe("POST /api/leads", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Run the after() callbacks at once, so the test sees what they send.
    mocks.after.mockImplementation((fn: () => unknown) => fn());
  });

  it("sends the receipt for a new lead", async () => {
    mocks.submitLead.mockResolvedValue({ ok: true, leadId: "l1", created: true, lead });
    const response = await POST(request());
    expect(response.status).toBe(201);
    expect(mocks.sendLeadReceipt).toHaveBeenCalledTimes(1);
    expect(mocks.sendMetaLeadEvent).toHaveBeenCalledTimes(1);
  });

  it("sends nothing again when the submission was already saved", async () => {
    mocks.submitLead.mockResolvedValue({ ok: true, leadId: "l1", created: false, lead });
    const response = await POST(request());
    expect(response.status).toBe(201);
    expect(await response.json()).toMatchObject({ ok: true });
    expect(mocks.after).not.toHaveBeenCalled();
    expect(mocks.sendLeadReceipt).not.toHaveBeenCalled();
    expect(mocks.sendMetaLeadEvent).not.toHaveBeenCalled();
  });
});
