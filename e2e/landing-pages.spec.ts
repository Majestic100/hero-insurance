import { expect, test, type Page } from "@playwright/test";

/**
 * The ad landing pages (/lp/*) in a real browser: one question per screen.
 * Every API is mocked, so nothing is saved and no register is called.
 */

const EGEVEJ = { id: "0a3f5081-1b18-32b8-e044-0003ba298018", text: "Egevej 5, 4030 Tune" };
const UTM = "utm_source=meta&utm_medium=paid_social&utm_campaign=lp_test&utm_content=video_a";

test.beforeEach(async ({ context, baseURL }) => {
  await context.addCookies([
    { name: "hi_consent", value: "v1.marketing-0", url: baseURL ?? "http://localhost:3100" },
  ]);
  await context.route("**/api/funnel", (route) => route.fulfill({ status: 204 }));
  await context.route("**/api/postnummer/*", (route) => route.fulfill({ json: { city: "Tune" } }));
  await context.route("**/api/adresser?*", (route) => {
    const query = new URL(route.request().url()).searchParams.get("q") ?? "";
    return route.fulfill({ json: { suggestions: /^egevej 5/i.test(query) ? [EGEVEJ] : [] } });
  });
  await context.route("**/api/nummerplade/*", (route) => {
    const plate = new URL(route.request().url()).pathname.split("/").pop();
    if (plate === "AB12345") return route.fulfill({ json: { description: "Toyota Yaris 1.0 (2018)" } });
    return route.fulfill({ status: plate === "DOWN503" ? 503 : 404, json: { error: "Fejl." } });
  });
  await context.route("**/api/bbr/*", (route) =>
    route.fulfill({
      json: {
        buildYear: 1964,
        livingArea: 124,
        roofType: "hard",
        houseType: "detached",
        residenceType: "detached_house",
        tenure: "owner",
      },
    }),
  );
});

type Lead = {
  submissionId: string;
  values: Record<string, unknown> & { insuranceTypes: string[] };
  attribution: Record<string, string>;
  priceCheck?: unknown;
  consentVersions: Record<string, string>;
};

async function mockLeads(page: Page) {
  const bodies: Lead[] = [];
  await page.route("**/api/leads", async (route) => {
    bodies.push(route.request().postDataJSON());
    await route.fulfill({ status: 201, json: { ok: true } });
  });
  return bodies;
}

const heading = (page: Page, name: string | RegExp) =>
  expect(page.getByRole("heading", { name })).toBeVisible();

/** Large answer buttons go on by themselves. */
const answer = (page: Page, name: string | RegExp) => page.getByRole("button", { name }).click();
const yes = (page: Page) => page.getByRole("button", { name: "Ja", exact: true }).click();
const no = (page: Page) => page.getByRole("button", { name: "Nej", exact: true }).click();
const back = (page: Page) => page.getByRole("button", { name: "Tilbage" }).click();

async function plate(page: Page, value: string, button = "Find min bil") {
  await page.getByLabel("Skriv din nummerplade").fill(value);
  await page.getByRole("button", { name: button }).click();
}

async function chooseAddress(page: Page, button: string) {
  await page.getByRole("combobox").fill("egevej 5");
  await page.getByRole("option", { name: EGEVEJ.text }).click();
  await page.getByRole("button", { name: button }).click();
}

async function skipCurrentInsurance(page: Page) {
  await heading(page, "Nuværende selskab");
  await answer(page, "Spring over");
  await heading(page, /Hvad betaler du/);
  await answer(page, "Spring over");
}

async function aboutYou(page: Page) {
  await heading(page, "Dit fødselsår");
  await page.getByLabel("Dit fødselsår").fill("1985");
  await answer(page, "Næste");
  await heading(page, "Er du registreret i RKI?");
  await no(page);
  await expect(page.getByText("Gør din forespørgsel klar...")).toBeVisible();
  await heading(page, "Dine oplysninger");
}

/** With only a car the address is not known yet, so the contact step asks. */
async function homeAddress(page: Page) {
  await page.getByRole("combobox", { name: "Din adresse" }).fill("egevej 5");
  await page.getByRole("option", { name: EGEVEJ.text }).click();
}

async function sendContact(page: Page) {
  await page.getByLabel("Fulde navn", { exact: true }).fill("Test Testesen");
  await page.getByLabel("Telefonnummer", { exact: true }).fill("20 12 34 56");
  await page.getByLabel("E-mail", { exact: true }).fill("test@example.dk");
  await page.getByRole("checkbox", { name: /blive kontaktet/ }).check();
  await answer(page, "Få mine 3 tilbud");
  await expect(page).toHaveURL(/\/tilbud\/tak$/);
}

test("/lp/bil: a found plate, contents added, one lead with slug and UTMs", async ({ page }) => {
  const bodies = await mockLeads(page);
  await page.goto(`/lp/bil?${UTM}`);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);

  await plate(page, "ab 12 345");
  await heading(page, "Er det din bil?");
  await expect(page.getByText("Toyota Yaris 1.0 (2018)")).toBeVisible();
  await expect(page.locator("[data-car-logo$='/toyota.svg']")).toBeVisible();
  await yes(page);
  await answer(page, /^Ansvar og kasko/);
  await skipCurrentInsurance(page);

  await heading(page, /samle bil og indbo/);
  await yes(page);
  await heading(page, "Hvilken bolig skal forsikres?");
  await chooseAddress(page, "Find boligen");
  await heading(page, "Passer oplysningerne om boligen?");
  await expect(page.getByText("124 m²")).toBeVisible();
  await answer(page, "Ja, det passer");
  await answer(page, "2 personer");
  await answer(page, "500.000-750.000 kr.");
  await aboutYou(page);

  // The address is known, so it is shown and not asked for.
  await expect(page.getByText(EGEVEJ.text)).toBeVisible();
  await expect(page.getByRole("combobox", { name: "Din adresse" })).toHaveCount(0);

  // Nothing is ticked in advance, and the consent is required.
  for (const box of await page.getByRole("checkbox").all()) await expect(box).not.toBeChecked();
  await answer(page, "Få mine 3 tilbud");
  await expect(page.getByRole("alert").first()).toBeVisible();
  expect(bodies).toHaveLength(0);
  await sendContact(page);

  expect(bodies).toHaveLength(1);
  expect(bodies[0].submissionId).toMatch(/^[0-9a-f-]{36}$/);
  expect(bodies[0].values).toMatchObject({
    insuranceTypes: ["car", "home_contents"],
    car: { hasLicensePlate: "yes", licensePlate: "AB12345", coverage: "comprehensive" },
    home_contents: { address: EGEVEJ, livingArea: 124, tenure: "owner" },
    homeAddress: EGEVEJ,
    streetAddress: "Egevej 5",
    postalCode: "4030",
    city: "Tune",
    consentPartnerContact: true,
    consentMarketing: false,
  });
  // For the consent proof: the text version this page showed.
  expect(bodies[0].consentVersions.consentPartnerContact).toMatch(/^\d{4}-\d{2}-\d{2}\.\d+$/);
  expect(bodies[0].values).not.toHaveProperty("lp");
  expect(bodies[0].attribution).toEqual({
    utm_source: "meta",
    utm_medium: "paid_social",
    utm_campaign: "lp_test",
    utm_content: "video_a",
    landing_page: "/lp/bil",
    lp_slug: "lp_bil",
  });
});

test("/lp/bil: an unknown plate gives the manual fields, and can be corrected", async ({ page }) => {
  await page.goto("/lp/bil");
  await plate(page, "zz 99 999");
  await expect(page.getByText(/Vi kan ikke finde ZZ99999/)).toBeVisible();
  await heading(page, "Mærke");
  await answer(page, "ret nummerpladen");
  await plate(page, "ab 12 345");
  await heading(page, "Er det din bil?");
  // Not my car: back to the plate.
  await no(page);
  await expect(page.getByLabel("Skriv din nummerplade")).toBeVisible();
  await answer(page, "Fortsæt uden");
  await heading(page, "Mærke");
});

test("/lp/bil: when the register is down, the visitor still gets on", async ({ page }) => {
  await page.goto("/lp/bil");
  await plate(page, "down503");
  await heading(page, "Mærke");
  await answer(page, "fortsæt med nummerpladen");
  await heading(page, "Hvilken dækning ønsker du?");
});

test("/lp/hus: BBR facts can be corrected, back and reload keep the answers", async ({ page }) => {
  const bodies = await mockLeads(page);
  await page.goto(`/lp/hus?${UTM}`);
  await chooseAddress(page, "Find mit hus");
  await heading(page, "Passer oplysningerne om boligen?");
  await answer(page, "Ret boligoplysninger");
  await page.getByLabel("Boligareal").fill("140");
  await answer(page, "Næste");
  await heading(page, "Nuværende selskab");

  await back(page);
  await expect(page.getByText("140 m²")).toBeVisible();
  await page.reload();
  await expect(page.getByText("140 m²")).toBeVisible();
  await answer(page, "Ja, det passer");
  await skipCurrentInsurance(page);

  await heading(page, "Vil du også have tilbud på indbo?");
  await no(page);
  await aboutYou(page);
  await sendContact(page);
  expect(bodies[0].values.insuranceTypes).toEqual(["house"]);
  expect(bodies[0].values.house).toMatchObject({ livingArea: 140, buildYear: 1964 });
  expect(bodies[0].attribution.lp_slug).toBe("lp_hus");
});

test("/lp/indbo: the car is added with a plate", async ({ page }) => {
  const bodies = await mockLeads(page);
  await page.goto("/lp/indbo");
  await chooseAddress(page, "Find min bolig");
  await answer(page, "Ja, det passer");
  await answer(page, "1 person");
  await answer(page, "Ved ikke");
  await skipCurrentInsurance(page);
  await heading(page, /samle indbo og bil/);
  await yes(page);
  await plate(page, "ab12345");
  await yes(page);
  await answer(page, /^Ansvar og delkasko/);
  await aboutYou(page);
  await sendContact(page);
  expect(bodies[0].values.insuranceTypes).toEqual(["home_contents", "car"]);
  // The slug is sent without UTMs too.
  expect(bodies[0].attribution).toEqual({ landing_page: "/lp/indbo", lp_slug: "lp_indbo" });
});

test("/lp/saml: no car, only contents", async ({ page }) => {
  const bodies = await mockLeads(page);
  await page.goto("/lp/saml");
  await answer(page, "Fortsæt");
  await expect(page.getByText("Vælg mindst én forsikring.")).toBeVisible();
  await page.getByText("Indbo", { exact: true }).click();
  await answer(page, "Fortsæt");
  await heading(page, "Hvilken bolig skal forsikres?");
  await chooseAddress(page, "Find boligen");
  await answer(page, "Ja, det passer");
  await answer(page, "2 personer");
  await answer(page, "Ved ikke");
  await skipCurrentInsurance(page);
  await aboutYou(page);
  await sendContact(page);
  expect(bodies[0].values.insuranceTypes).toEqual(["home_contents"]);
});

test("/lp/saml: all three, and the address is only asked for once", async ({ page }) => {
  const bodies = await mockLeads(page);
  await page.goto("/lp/saml");
  for (const label of ["Indbo", "Bil", "Hus"]) await page.getByText(label, { exact: true }).click();
  await answer(page, "Fortsæt");
  await heading(page, "Hvilken bil skal forsikres?");
  await plate(page, "ab12345");
  await yes(page);
  await answer(page, /^Ansvar og kasko/);
  await skipCurrentInsurance(page);
  await chooseAddress(page, "Find boligen");
  await expect(page.getByText("Husforsikring")).toBeVisible();
  await answer(page, "Ja, det passer");
  await expect(page.getByText("Indboforsikring")).toBeVisible();
  await expect(page.getByText(EGEVEJ.text)).toBeVisible();
  await answer(page, "Ja, det passer");
  await answer(page, "2 personer");
  await answer(page, "Ved ikke");
  await aboutYou(page);
  await sendContact(page);
  expect(bodies[0].values.insuranceTypes).toEqual(["car", "house", "home_contents"]);
  expect(bodies[0].values).not.toHaveProperty("lp");
});

test("/lp/prisstigning: one tap leads into the picked flow", async ({ page }) => {
  const bodies = await mockLeads(page);
  await page.goto("/lp/prisstigning");
  await answer(page, "Indbo");
  await heading(page, "Hvilken bolig skal forsikres?");
  await back(page);
  await answer(page, "Samlet pakke");
  await heading(page, "Hvad vil du have tilbud på?");
  await page.getByText("Indbo", { exact: true }).click();
  await answer(page, "Fortsæt");
  await chooseAddress(page, "Find boligen");
  await answer(page, "Ja, det passer");
  await answer(page, "2 personer");
  await answer(page, "Ved ikke");
  await skipCurrentInsurance(page);
  await aboutYou(page);
  await sendContact(page);
  expect(bodies[0].values.insuranceTypes).toEqual(["home_contents"]);
  expect(bodies[0].attribution.lp_slug).toBe("lp_prisstigning");
});

test("/lp/elbil: plate first, help texts about electric cars, contents and house offered", async ({ page }) => {
  const bodies = await mockLeads(page);
  await page.goto("/lp/elbil");
  await plate(page, "ab12345", "Find min elbil");
  await yes(page);
  await expect(page.getByText(/skader på batteriet/)).toBeVisible();
  await answer(page, /^Ansvar og kasko/);
  await skipCurrentInsurance(page);
  await heading(page, "Vil du også have tilbud på indbo?");
  await no(page);
  await heading(page, "Vil du også have tilbud på hus?");
  await no(page);
  await aboutYou(page);
  await homeAddress(page);
  await sendContact(page);
  expect(bodies[0].values.insuranceTypes).toEqual(["car"]);
  expect(bodies[0].attribution.lp_slug).toBe("lp_elbil");
});

test("/lp/huskoeb: house and change of ownership, the home is only asked for once", async ({ page }) => {
  const bodies = await mockLeads(page);
  await page.goto("/lp/huskoeb");
  await chooseAddress(page, "Find huset");
  await answer(page, "Ja, det passer");
  await heading(page, "Forventet salgspris");
  await page.getByLabel("Forventet salgspris").fill("3500000");
  await answer(page, "Næste");
  await heading(page, "Vil du også have tilbud på indbo?");
  await no(page);
  await heading(page, "Vil du også have tilbud på bil?");
  await no(page);
  await aboutYou(page);
  await sendContact(page);
  expect(bodies[0].values.insuranceTypes).toEqual(["house", "change_of_ownership"]);
  expect(bodies[0].values.change_of_ownership).toMatchObject({
    role: "buyer",
    address: EGEVEJ,
    buildYear: 1964,
    livingArea: 124,
    salePrice: 3500000,
  });
});

// Outside Vercel the range is the placeholder: 1.000 to 2.000 kr. a year.
test("/lp/pristjek: the three results, and nothing is asked for twice", async ({ page }) => {
  const bodies = await mockLeads(page);
  await page.goto(`/lp/pristjek?${UTM}`);
  await answer(page, "Tjek min pris");
  await expect(page.getByText("Vælg en forsikring.")).toBeVisible();
  await page.getByText("Bil", { exact: true }).click();
  const price = page.getByLabel("Hvad betaler du i dag?");
  await price.fill("50");
  await page.getByLabel("Nummerplade").fill("ab12345");
  await answer(page, "Tjek min pris");
  await heading(page, "Din pris ser skarp ud.");
  await back(page);
  await price.fill("1.500");
  await page.getByText("Pr. år").click();
  await answer(page, "Tjek min pris");
  await heading(page, /Din pris ligger i normalområdet/);
  await back(page);
  await price.fill("5.500");
  await answer(page, "Tjek min pris");
  await heading(page, "Du betaler sandsynligvis mere end normalt for bilforsikring.");
  await expect(page.getByText(/^\[PLACEHOLDER\]/)).toBeVisible();
  await answer(page, "Få mine 3 tilbud");

  // "Nej" goes to the plate, and a found car goes on from there.
  await heading(page, "Er det din bil?");
  await no(page);
  await heading(page, "Hvilken bil skal forsikres?");
  await plate(page, "ab12345");
  await yes(page);
  await answer(page, /^Ansvar og kasko/);
  await heading(page, "Nuværende selskab");
  await answer(page, "Spring over");
  await heading(page, /samle bil og indbo/);
  await no(page);
  await aboutYou(page);
  await homeAddress(page);
  await sendContact(page);
  expect(bodies[0].priceCheck).toEqual({ type: "bil", price: 5500, period: "yearly" });
  expect(bodies[0].values.car).toMatchObject({ licensePlate: "AB12345", currentMonthlyPrice: 458 });
  expect(bodies[0].attribution).toMatchObject({
    lp_slug: "lp_pristjek",
    landing_page: "/lp/pristjek",
    utm_campaign: "lp_test",
  });
});

test("/lp/pristjek: the postal code narrows the address search", async ({ page }) => {
  await page.goto("/lp/pristjek");
  await page.getByText("Hus", { exact: true }).click();
  await page.getByLabel("Hvad betaler du i dag?").fill("500");
  await page.getByLabel("Postnummer").fill("4030");
  await answer(page, "Tjek min pris");
  await heading(page, /mere end normalt for husforsikring/);
  await answer(page, "Få mine 3 tilbud");
  await heading(page, "Hvilken bolig skal forsikres?");
  const search = page.waitForRequest((request) => request.url().includes("4030"));
  await chooseAddress(page, "Find boligen");
  await search;
  await heading(page, "Passer oplysningerne om boligen?");
});

test("?by= puts the city in the headline and in the lead, and nothing else gets in", async ({ page }) => {
  const bodies = await mockLeads(page);
  await page.goto("/lp/unge-bilister?by=%3Cb%3EAarhus%3C%2Fb%3E");
  await heading(page, "Bilforsikring under 25 år?");
  await page.goto(`/lp/unge-bilister?by=aarhus&${UTM}`);
  await heading(page, "Bilforsikring under 25 år i Aarhus?");
  await plate(page, "ab12345");
  await yes(page);
  await answer(page, /^Ansvar og kasko/);
  await skipCurrentInsurance(page);
  await no(page);
  await heading(page, "Vil du også have tilbud på ulykkesforsikring?");
  await yes(page);
  await heading(page, "Hvem skal være dækket?");
  await page.getByRole("group").getByRole("button").first().click();
  await heading(page, "Hvad laver du til daglig?");
  await answer(page, "Studerende");
  await aboutYou(page);
  await homeAddress(page);
  await sendContact(page);
  expect(bodies[0].values.insuranceTypes).toEqual(["car", "accident_health"]);
  expect(bodies[0].values.accident_health).toMatchObject({ coverageTypes: ["accident"], occupation: "student" });
  expect(bodies[0].attribution).toMatchObject({
    lp_slug: "lp_unge_bilister",
    lp_by: "Aarhus",
    utm_campaign: "lp_test",
  });
});

test("/lp/55-plus: contents, house and a holiday home with its own address", async ({ page }) => {
  const bodies = await mockLeads(page);
  await page.goto("/lp/55-plus");
  await chooseAddress(page, "Find min bolig");
  await answer(page, "Ja, det passer");
  await answer(page, "2 personer");
  await answer(page, "Ved ikke");
  await skipCurrentInsurance(page);
  await heading(page, "Vil du også have tilbud på husforsikring?");
  await no(page);
  await heading(page, "Vil du også have tilbud på bil?");
  await no(page);
  await heading(page, "Vil du også have tilbud på fritidshus?");
  await yes(page);
  await heading(page, "Hvilket fritidshus skal forsikres?");
  await chooseAddress(page, "Find fritidshuset");
  await answer(page, "Ja, det passer");
  if (await page.getByRole("heading", { name: "Hvilken type?" }).count()) await answer(page, "Sommerhus");
  await heading(page, "Lejer du fritidshuset ud?");
  await no(page);
  await aboutYou(page);
  await sendContact(page);
  expect(bodies[0].values.insuranceTypes).toEqual(["home_contents", "holiday_home"]);
  expect(bodies[0].values.holiday_home).toMatchObject({ address: EGEVEJ, rentedOut: "no" });
  expect(bodies[0].attribution.lp_slug).toBe("lp_55_plus");
});

test("/lp/guide/dyr-bilforsikring: both start fields open the questions", async ({ page }) => {
  await page.goto("/lp/guide/dyr-bilforsikring");
  await heading(page, "3 ting, der gør din bilforsikring dyrere i år");
  await expect(page.getByText(/^Annonce fra/)).toBeVisible();
  const plates = page.getByLabel("Skriv din nummerplade");
  await expect(plates).toHaveCount(2);
  await plates.last().fill("ab12345");
  await page.getByRole("button", { name: "Find min bil" }).last().click();
  await heading(page, "Er det din bil?");
  await back(page);
  await heading(page, /^3 ting/);
  await page.getByRole("button", { name: "Find min bil" }).first().click();
  await heading(page, "Er det din bil?");
  await yes(page);
  await heading(page, "Hvilken dækning ønsker du?");
});

test("a made-up phone number is caught as soon as the visitor leaves the field", async ({ page }) => {
  await page.goto("/lp/bil");
  await plate(page, "ab12345");
  await yes(page);
  await answer(page, /^Ansvar og kasko/);
  await skipCurrentInsurance(page);
  await no(page);
  await aboutYou(page);
  const phone = page.getByLabel("Telefonnummer", { exact: true });
  const error = page.getByText("Tjek telefonnummeret. Det ligner ikke et dansk nummer.");
  await phone.fill("12 34 56 78");
  await expect(error).toHaveCount(0);
  await phone.blur();
  await expect(error).toBeVisible();
  await phone.fill("20 12 34 56");
  await phone.blur();
  await expect(error).toHaveCount(0);
});

test("an unknown landing page is not found", async ({ page }) => {
  for (const path of ["/lp/findes-ikke", "/lp/guide/findes-ikke", "/lp/guide"]) {
    // Not the status: with Cache Components the first visit streams a 200.
    await page.goto(path);
    await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute("content", /noindex/);
    await expect(page.getByLabel("Skriv din nummerplade")).toHaveCount(0);
    await heading(page, "Siden findes ikke");
  }
});

test("the landing page draft stays out of the quote form", async ({ page }) => {
  await page.goto("/lp/bil");
  await plate(page, "ab12345");
  await heading(page, "Er det din bil?");
  await page.goto("/tilbud");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  for (const box of await page.getByRole("checkbox").all()) await expect(box).not.toBeChecked();
});
