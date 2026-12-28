import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  after: vi.fn(),
  postMetaEvents: vi.fn(),
}));

vi.mock("next/server", () => ({
  after: mocks.after,
  connection: async () => {},
}));
vi.mock("@/lib/env/server", () => ({
  getMetaEnv: () => ({ NEXT_PUBLIC_META_PIXEL_ID: "123", META_CAPI_ACCESS_TOKEN: "token" }),
}));
vi.mock("@/lib/tracking/meta-capi", () => ({ postMetaEvents: mocks.postMetaEvents }));

import { CONSENT_COOKIE, serializeConsent } from "@/lib/tracking/consent";

import { POST } from "./route";

const COOKIE_FBC = "fb.1.1733750000000.IwAR2cookie";
const BODY_FBC = "fb.1.1733750000000.IwAR2body";

const event = {
  eventName: "PageView",
  eventId: "11111111-1111-4111-8111-111111111111",
  url: "https://blivgodtforsikret.dk/",
};

function request(body: unknown, extraCookie = "") {
  const consent = `${CONSENT_COOKIE}=${serializeConsent({ marketing: true, statistics: false })}`;
  return new Request("https://blivgodtforsikret.dk/api/meta-event", {
    method: "POST",
    headers: { cookie: extraCookie ? `${consent}; ${extraCookie}` : consent },
    body: JSON.stringify(body),
  });
}

function sentFbc(): string | undefined {
  const events = mocks.postMetaEvents.mock.calls[0]?.[0] as { user_data: { fbc?: string } }[];
  return events?.[0]?.user_data.fbc;
}

describe("POST /api/meta-event", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.after.mockImplementation((fn: () => unknown) => fn());
  });

  it("prefers the _fbc cookie over the click id in the body", async () => {
    const response = await POST(request({ ...event, fbc: BODY_FBC }, `_fbc=${COOKIE_FBC}`));
    expect(response.status).toBe(204);
    expect(sentFbc()).toBe(COOKIE_FBC);
  });

  it("uses a valid click id from the body when the cookie is missing", async () => {
    const response = await POST(request({ ...event, fbc: BODY_FBC }));
    expect(response.status).toBe(204);
    expect(sentFbc()).toBe(BODY_FBC);
  });

  it("drops a click id that is not Meta's _fbc format", async () => {
    const response = await POST(request({ ...event, fbc: "not-an-fbc" }));
    expect(response.status).toBe(204);
    expect(mocks.postMetaEvents).toHaveBeenCalledTimes(1);
    expect(sentFbc()).toBeUndefined();
  });

  it("sends nothing without marketing consent", async () => {
    const response = await POST(
      new Request("https://blivgodtforsikret.dk/api/meta-event", {
        method: "POST",
        body: JSON.stringify({ ...event, fbc: BODY_FBC }),
      }),
    );
    expect(response.status).toBe(204);
    expect(mocks.postMetaEvents).not.toHaveBeenCalled();
  });
});
