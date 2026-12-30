import { expect, test, type Page, type Route } from "@playwright/test";

/**
 * The whole quote flow in a real browser. POST /api/leads is mocked, so
 * nothing is saved; the server side is covered by unit tests and was
 * verified against the dev database. The postal code lookup is mocked too,
 * so the tests never call Datafordeler.
 */

const next = (page: Page) => page.getByRole("button", { name: "Næste" }).click();

const CITIES: Record<string, string> = {
  "2100": "København Ø",
  "4030": "Tune",
  "8000": "Aarhus C",
};
const EGEVEJ = { id: "0a3f5081-1b18-32b8-e044-0003ba298018", text: "Egevej 5, 4030 Tune" };

// A choice in the cookie banner, so the banner does not cover the form.
test.beforeEach(async ({ context, baseURL }) => {
  await context.addCookies([
    { name: "hi_consent", value: "v1.marketing-0", url: baseURL ?? "http://localhost:3100" },
  ]);
  await context.route("**/api/postnummer/*", (route) => {
    const city = CITIES[new URL(route.request().url()).pathname.split("/").pop() ?? ""];
    return city
      ? route.fulfill({ json: { city } })
      : route.fulfill({ status: 404, json: { error: "Ukendt postnummer." } });
  });
  // Address search: only "Egevej 5..." is known.
  await context.route("**/api/adresser?*", (route) => {
    const query = new URL(route.request().url()).searchParams.get("q") ?? "";
    const suggestions = /^egevej 5/i.test(query) ? [EGEVEJ] : [];
    return route.fulfill({ json: { suggestions } });
  });
  await context.route("**/api/nummerplade/*", (route) =>
    route.request().url().endsWith("/AB12345")
      ? route.fulfill({ json: { description: "Toyota Yaris 1.0 (2018)" } })
      : route.fulfill({ status: 404, json: { error: "Ukendt nummerplade." } }),
  );
  await context.route("**/api/bbr/*", (route) =>
    route.request().url().endsWith(EGEVEJ.id)
      ? route.fulfill({ json: { buildYear: 1964, livingArea: 124, roofType: "hard" } })
      : route.fulfill({ status: 404, json: { error: "Ingen bolig fundet i BBR." } }),
  );
});

async function fillContact(page: Page) {
  await expect(page.getByRole("heading", { name: "Dine oplysninger" })).toBeVisible();
  await page.getByLabel("Fulde navn", { exact: true }).fill("Test Testesen");
  await page.getByLabel("E-mail", { exact: true }).fill("Test@Example.dk");
  await page.getByLabel("Telefonnummer", { exact: true }).fill("+45 20 12 34 56");
  // One address field with suggestions; street, postal code and city are
  // read from it, not asked for.
  await page.getByRole("combobox", { name: "Din adresse" }).fill("egevej 5");
  await page.getByRole("option", { name: EGEVEJ.text }).click();
  await expect(page.getByLabel("Postnummer", { exact: true })).toHaveCount(0);
  await page.getByLabel("Dit fødselsår", { exact: true }).fill("1985");
  await page.getByRole("radio", { name: "Nej" }).click();
  // The consent is on the same step: the caller ticks it and sends.
}

async function fillTravel(page: Page) {
  await expect(page.getByRole("heading", { name: "Rejseforsikring" })).toBeVisible();
  await page.getByRole("radio", { name: /^Helårsrejseforsikring/ }).click();
  await page.getByRole("radio", { name: "Europa" }).click();
  await page.getByRole("radio", { name: "Kun mig" }).click();
  await page.getByRole("radio", { name: "Nej" }).click();
  await next(page);
}

/** Mocks POST /api/leads and returns the bodies it received. */
async function mockLeadsApi(
  page: Page,
  respond: (route: Route) => Promise<void> = (route) =>
    route.fulfill({ status: 201, json: { ok: true } }),
) {
  const bodies: unknown[] = [];
  await page.route("**/api/leads", async (route) => {
    bodies.push(route.request().postDataJSON());
    await respond(route);
  });
  return bodies;
}

test("a car lead from the homepage to the thank-you page", async ({ page }) => {
  const bodies = await mockLeadsApi(page);

  await page.goto("/");
  const picker = page.getByRole("form", { name: "Vælg forsikringer", exact: true });
  await picker.getByText("Bil", { exact: true }).click();
  await expect(picker.getByRole("checkbox", { name: "Bil" })).toBeChecked();
  await picker.getByRole("button", { name: "Få mine tilbud" }).click();

  // The homepage choice skips the selection step.
  await expect(page).toHaveURL(/\/tilbud\?trin=bil$/);

  // Required fields are enforced, in Danish.
  await expect(page.getByRole("heading", { name: "Bilforsikring", exact: true })).toBeVisible();
  // "Ja, I know the plate" is picked already (owner, 2026-12-15).
  await expect(page.getByRole("radio", { name: "Ja" })).toBeChecked();
  await next(page);
  await expect(page.locator("form").getByRole("alert").first()).toHaveText("Udfyld feltet.");

  // A typo gives a hint, the right plate shows the car.
  const plate = page.getByLabel("Nummerplade", { exact: true });
  await plate.fill("ab 12 346");
  await expect(page.getByText("Vi kan ikke finde nummerpladen")).toBeVisible();
  await plate.fill("ab 12 345");
  await expect(page.getByText("Toyota Yaris 1.0 (2018)")).toBeVisible();
  // The cover is picked already; driver and mileage are optional, folded away.
  await expect(page.getByRole("radio", { name: /^Ansvar og kasko/ })).toBeChecked();
  await expect(page.getByRole("radio", { name: "Mig" })).toBeHidden();
  await next(page);

  await fillContact(page);

  await expect(page.getByText("Du får tilbud på:")).toBeVisible();
  await expect(page.getByText("Du får tilbud på:").locator("..")).toContainText("Bil");
  await page.getByRole("checkbox", { name: /blive kontaktet med tilbud/ }).click();
  await page.getByRole("button", { name: /Send forespørgsel/ }).click();

  await expect(page).toHaveURL(/\/tilbud\/tak$/);
  await expect(page.getByRole("heading", { name: "Tak, Test" })).toBeVisible();
  // The receipt: reference from the submission id, the chosen type.
  const receipt = page.getByRole("region", { name: "Kvittering" });
  await expect(receipt).toContainText("Referencenummer");
  await expect(receipt).toContainText("Bilforsikring");
  // The optional "why" question is on the thank-you page now, and is added
  // to the same lead.
  const reasons: unknown[] = [];
  await page.route("**/api/leads/search-reason", async (route) => {
    reasons.push(route.request().postDataJSON());
    await route.fulfill({ json: { ok: true } });
  });
  const reason = page.getByRole("region", { name: /Hvad fik dig til at søge tilbud i dag/ });
  await reason.getByLabel("Vælg en grund").selectOption("new_car");
  await reason.getByRole("button", { name: "Send svar" }).click();
  await expect(page.getByText("Tak for dit svar.")).toBeVisible();
  expect(reasons[0]).toEqual({
    submissionId: (bodies[0] as { submissionId: string }).submissionId,
    reason: "new_car",
  });

  // Read once: a reload shows the general thank you.
  await page.reload();
  await expect(page.getByRole("heading", { name: "Tak for din forespørgsel" })).toBeVisible();

  expect(bodies).toHaveLength(1);
  expect(bodies[0]).toMatchObject({
    submissionId: expect.stringMatching(/^[0-9a-f-]{36}$/),
    values: {
      insuranceTypes: ["car"],
      car: { hasLicensePlate: "yes", licensePlate: "ab 12 345" },
      email: "Test@Example.dk",
      consentPartnerContact: true,
    },
    // For the consent proof: the text version this page showed.
    consentVersions: { consentPartnerContact: expect.stringMatching(/^\d{4}-\d{2}-\d{2}\.\d+$/) },
  });
  // The draft is cleared after sending.
  expect(await page.evaluate(() => sessionStorage.getItem("hero-insurance:form-draft"))).toBeNull();
});

test("consent is required and server errors are shown", async ({ page }) => {
  await mockLeadsApi(page, (route) =>
    route.fulfill({
      status: 500,
      json: { error: "Vi kunne ikke sende din forespørgsel. Prøv igen om lidt." },
    }),
  );

  await page.goto("/tilbud?forsikring=rejse");
  // A link with the type chosen starts on its step (owner, 2026-12-15).
  await expect(page).toHaveURL(/\?trin=rejse$/);
  await fillTravel(page);
  await fillContact(page);

  const send = page.getByRole("button", { name: /Send forespørgsel/ });
  await send.click();
  await expect(page.locator("form").getByRole("alert")).toContainText("Du skal give samtykke");

  // The full consent opens in a dialog, and can be given from there.
  await page.getByRole("button", { name: "Læs samtykket" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("op til 3 forsikringsselskaber og forsikringsformidlere");
  await dialog.getByRole("button", { name: "Jeg giver samtykke" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("checkbox", { name: /blive kontaktet med tilbud/ })).toBeChecked();
  await send.click();
  await expect(page.locator("form").getByRole("alert")).toHaveText(
    "Vi kunne ikke sende din forespørgsel. Prøv igen om lidt.",
  );
  await expect(page).toHaveURL(/trin=kontakt/);
});

test("answers and contact details survive back, another page and a reload", async ({
  page,
}) => {
  await page.goto("/tilbud?forsikring=rejse");
  // A link with the type chosen starts on its step (owner, 2026-12-15).
  await expect(page).toHaveURL(/\?trin=rejse$/);
  await fillTravel(page);
  await expect(page).toHaveURL(/trin=kontakt/);
  await page.getByLabel("Fulde navn", { exact: true }).fill("Test Testesen");
  await page.getByLabel("E-mail", { exact: true }).fill("test@example.dk");

  await page.goBack();
  await expect(page.getByRole("heading", { name: "Rejseforsikring" })).toBeVisible();
  await expect(page.getByRole("radio", { name: "Europa" })).toBeChecked();
  await page.goForward();
  await expect(page.getByLabel("Fulde navn", { exact: true })).toHaveValue("Test Testesen");

  // Off to another page and back: everything is filled in again.
  await page.goto("/om-os");
  await page.goBack();
  await expect(page.getByRole("heading", { name: "Dine oplysninger" })).toBeVisible();
  await expect(page.getByLabel("Fulde navn", { exact: true })).toHaveValue("Test Testesen");
  await expect(page.getByLabel("E-mail", { exact: true })).toHaveValue("test@example.dk");

  await page.reload();
  await expect(page.getByLabel("Fulde navn", { exact: true })).toHaveValue("Test Testesen");

  // Consents are never remembered.
  const draft = await page.evaluate(() =>
    sessionStorage.getItem("hero-insurance:form-draft"),
  );
  expect(draft).toContain("europe");
  expect(draft).toContain("Test");
  expect(draft).not.toContain("consent");
});

test("an address that cannot be split asks for street and postal code", async ({ page }) => {
  await page.goto("/tilbud?forsikring=rejse");
  await expect(page).toHaveURL(/\?trin=rejse$/);
  await fillTravel(page);

  const address = page.getByRole("combobox", { name: "Din adresse" });
  await expect(page.getByLabel("Postnummer", { exact: true })).toHaveCount(0);
  // No house number and no postal code: the parts are asked for after the
  // user leaves the field.
  await address.fill("Testvej");
  await expect(page.getByLabel("Postnummer", { exact: true })).toHaveCount(0);
  await address.press("Tab");
  await page.getByLabel("Vejnavn og husnummer", { exact: true }).fill("Testvej 1");
  const postalCode = page.getByLabel("Postnummer", { exact: true });
  await postalCode.fill("2100");
  // The city is not a field of its own (owner, 2026-12-15): it follows the code.
  await expect(page.getByLabel("By", { exact: true })).toHaveCount(0);
  await expect(page.getByText("København Ø", { exact: true })).toBeVisible();
  await postalCode.fill("8000");
  await expect(page.getByText("Aarhus C", { exact: true })).toBeVisible();

  // A typed address with postal code and city is split like a picked one.
  await address.fill("Tretommervej 30A 8240 Risskov");
  await expect(page.getByLabel("Postnummer", { exact: true })).toHaveCount(0);
});

test("a type alias picks the type, and another type link starts a new request", async ({
  page,
}) => {
  await page.goto("/tilbud?forsikring=hus");
  await page.getByRole("combobox", { name: "Husets adresse" }).fill("egevej 5");
  await page.getByRole("option", { name: EGEVEJ.text }).click();
  // Wait for the BBR facts: when they arrive, the form saves its draft again.
  await expect(page.getByText("Boligoplysninger fra BBR")).toBeVisible();
  // The name from an earlier visit is kept; the house answers are not.
  await page.evaluate(() => {
    const draft = JSON.parse(sessionStorage.getItem("hero-insurance:form-draft") ?? "{}");
    draft.values.fullName = "Test Testesen";
    sessionStorage.setItem("hero-insurance:form-draft", JSON.stringify(draft));
  });

  await page.goto("/tilbud?forsikring=MC");
  await expect(page).toHaveURL(/\?trin=mc-atv-knallert$/);
  const draft = await page.evaluate(() => sessionStorage.getItem("hero-insurance:form-draft"));
  const { values } = JSON.parse(draft ?? "{}") as { values: Record<string, unknown> };
  expect(values.insuranceTypes).toEqual(["motorcycle_atv_moped"]);
  expect(values.fullName).toBe("Test Testesen");
  expect((values.house as Record<string, unknown> | undefined)?.address).toBeUndefined();

  // An unknown value is ignored, and the request stays as it was.
  await page.goto("/tilbud?forsikring=pension");
  const after = await page.evaluate(() => sessionStorage.getItem("hero-insurance:form-draft"));
  expect((JSON.parse(after ?? "{}") as { values: Record<string, unknown> }).values.insuranceTypes).toEqual([
    "motorcycle_atv_moped",
  ]);
});

test("camping starts with the plate and hides what the register knows", async ({ page }) => {
  await page.goto("/tilbud?forsikring=camping");
  await expect(page.getByRole("heading", { name: "Campingforsikring" })).toBeVisible();
  // The plate is the first question.
  const plate = page.getByRole("textbox", { name: /^Nummerplade/ });
  const plateBox = await plate.boundingBox();
  const typeBox = await page.getByRole("radio", { name: "Campingvogn" }).boundingBox();
  expect(plateBox!.y).toBeLessThan(typeBox!.y);
  await expect(page.getByLabel("Mærke og model", { exact: true })).toBeVisible();
  await plate.fill("AB 12 345");
  await expect(page.getByText("Toyota Yaris 1.0 (2018)")).toBeVisible();
  await expect(page.getByLabel("Mærke og model", { exact: true })).toHaveCount(0);
  await expect(page.getByLabel("Årgang", { exact: true })).toHaveCount(0);
  // The value is a range, not a number to type.
  await expect(page.getByRole("radio", { name: "200.000-350.000 kr." })).toBeVisible();
});

test("a type link replaces the types of an earlier visit", async ({ page }) => {
  await page.goto("/tilbud?forsikring=rejse");
  await fillTravel(page);
  await page.goto("/tilbud?forsikring=dyr");
  await expect(page).toHaveURL(/\?trin=dyr$/);
  const draft = await page.evaluate(() => sessionStorage.getItem("hero-insurance:form-draft"));
  const { values } = JSON.parse(draft ?? "{}") as { values: Record<string, unknown> };
  expect(values.insuranceTypes).toEqual(["pet"]);
});

test("a house address from the list fills in BBR facts and the contact address", async ({
  page,
}) => {
  const bodies = await mockLeadsApi(page);
  await page.goto("/tilbud?forsikring=hus");
  // A link with the type chosen starts on its step (owner, 2026-12-15).
  await expect(page).toHaveURL(/\?trin=hus$/);

  await expect(page.getByRole("heading", { name: "Husforsikring" })).toBeVisible();
  const address = page.getByRole("combobox", { name: "Husets adresse" });
  // The user typed the year before picking the address: it is kept.
  await page.getByLabel("Byggeår", { exact: true }).fill("1970");
  await address.fill("egevej 5");
  await page.getByRole("option", { name: EGEVEJ.text }).click();
  await expect(address).toHaveValue(EGEVEJ.text);

  // What BBR knows is shown as lines, not fields; the user's own year stays a field.
  const bbr = page.getByRole("region", { name: "Boligoplysninger fra BBR" });
  await expect(bbr).toContainText("124 m²");
  await expect(bbr).toContainText("Hårdt tag");
  await expect(page.getByLabel("Byggeår", { exact: true })).toHaveValue("1970");
  await bbr.getByRole("button", { name: "Ret boligoplysninger" }).click();
  await expect(page.getByLabel("Boligareal", { exact: true })).toHaveValue("124");
  await expect(page.getByRole("radio", { name: /^Hårdt tag/ })).toBeChecked();
  await page.getByRole("radio", { name: "Villa eller parcelhus" }).click();
  await next(page);

  // The address is asked once: the contact step shows it, ready to change.
  await expect(page.getByRole("heading", { name: "Dine oplysninger" })).toBeVisible();
  const home = page.getByRole("region", { name: "Din adresse" });
  await expect(home).toContainText("Egevej 5");
  await expect(home).toContainText("4030");
  await expect(home).toContainText("Tune");
  await page.getByLabel("Fulde navn", { exact: true }).fill("Test Testesen");
  await page.getByLabel("E-mail", { exact: true }).fill("test@example.dk");
  await page.getByLabel("Telefonnummer", { exact: true }).fill("20123456");
  await page.getByLabel("Dit fødselsår", { exact: true }).fill("1985");
  await page.getByRole("radio", { name: "Nej" }).click();

  await page.getByRole("checkbox", { name: /blive kontaktet med tilbud/ }).click();
  await page.getByRole("button", { name: /Send forespørgsel/ }).click();
  await expect(page).toHaveURL(/\/tilbud\/tak/);
  const { values } = bodies[0] as { values: { house: Record<string, unknown> } };
  expect(values.house).toMatchObject({ address: EGEVEJ, livingArea: 124, buildYear: 1970 });
});

test("an address that is not on the list can be typed by hand", async ({ page }) => {
  await page.goto("/tilbud?forsikring=hus");
  // A link with the type chosen starts on its step (owner, 2026-12-15).
  await expect(page).toHaveURL(/\?trin=hus$/);

  const address = page.getByRole("combobox", { name: "Husets adresse" });
  await next(page);
  await expect(page.locator("form").getByRole("alert").first()).toContainText(
    "Skriv adressen, og vælg den på listen.",
  );

  await address.fill("Ny Vej 1, 9999 Nyby");
  await expect(page.getByText("Vi kan ikke finde adressen")).toBeVisible();
  await page.getByLabel("Boligareal", { exact: true }).fill("150");
  await page.getByLabel("Byggeår", { exact: true }).fill("2024");
  await page.getByRole("radio", { name: /^Hårdt tag/ }).click();
  await page.getByRole("radio", { name: "Række- eller dobbelthus" }).click();
  await next(page);
  await expect(page.getByRole("heading", { name: "Dine oplysninger" })).toBeVisible();
  // The typed address is used on the contact step too, ready to change.
  const home = page.getByRole("region", { name: "Din adresse" });
  await expect(home).toContainText("Ny Vej 1, 9999 Nyby");
  await home.getByRole("button", { name: "Ret adresse" }).click();
  await expect(page.getByRole("combobox", { name: "Din adresse" })).toHaveValue("Ny Vej 1, 9999 Nyby");
});

test("the homepage picker takes several types, or none", async ({ page }) => {
  await page.goto("/");
  const picker = page.getByRole("form", { name: "Vælg forsikringer", exact: true });

  // Nothing ticked: the form opens on the selection step.
  await picker.getByRole("button", { name: "Få mine tilbud" }).click();
  await expect(page).toHaveURL(/\/tilbud\?trin=forsikringer$/);

  await page.goto("/");
  await picker.getByText("Rejse", { exact: true }).click();
  await picker.getByText("Indbo", { exact: true }).click();
  await picker.getByRole("button", { name: "Få mine tilbud" }).click();

  // Both are selected, and the form opens at the first of them.
  await expect(page).toHaveURL(/\/tilbud\?trin=indbo$/);
  await expect(page.getByRole("heading", { name: "Indboforsikring" })).toBeVisible();
});

test("the price check opens the form on the type with the price filled in", async ({ page }) => {
  const bodies = await mockLeadsApi(page);
  await page.goto("/");
  const check = page.getByRole("form", { name: "Hvad betaler du i dag?" });
  await check.getByLabel("Forsikring", { exact: true }).selectOption({ label: "Rejseforsikring" });
  await check.getByLabel("Din pris om måneden (ca.)", { exact: true }).fill("450");
  // No estimate shown while the range is not filled in.
  await expect(check.getByText(/betaler typisk/)).toHaveCount(0);
  await check.getByRole("button", { name: /Se hvad du kan spare/ }).click();

  await expect(page).toHaveURL(/\?trin=rejse$/);
  await expect(page.getByLabel(/^Hvad betaler du ca\. om måneden i dag/)).toHaveValue("450");
  await fillTravel(page);
  await fillContact(page);
  await page.getByRole("checkbox", { name: /blive kontaktet med tilbud/ }).click();
  await page.getByRole("button", { name: /Send forespørgsel/ }).click();
  await expect(page).toHaveURL(/\/tilbud\/tak/);
  const { values } = bodies[0] as { values: { travel: Record<string, unknown> } };
  expect(values.travel.currentMonthlyPrice).toBe(450);
});

test("the homepage hides cases without data and marks up its questions", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Rigtige kunder, rigtige priser" })).toHaveCount(0);
  const schema = await page
    .locator('script[type="application/ld+json"]')
    .evaluateAll((nodes) => nodes.map((node) => JSON.parse(node.textContent ?? "{}")));
  const faq = schema.find((item) => item["@type"] === "FAQPage");
  expect(faq.mainEntity).toHaveLength(7);

  // Every button to the form, and the second picker, lead to /tilbud.
  for (const link of await page.getByRole("link", { name: /Få mine tilbud/ }).all()) {
    expect(await link.getAttribute("href")).toBe("/tilbud");
  }
  const again = page.getByRole("form", { name: "Vælg forsikringer igen" });
  await again.getByText("Hus", { exact: true }).click();
  await again.getByRole("button", { name: "Få mine tilbud" }).click();
  await expect(page).toHaveURL(/\/tilbud\?trin=hus$/);
});

test("the UTM parameters of an ad click go with the lead", async ({ page }) => {
  const bodies = await mockLeadsApi(page);

  await page.goto(
    "/artikel/derfor-stiger-din-forsikring?utm_source=meta&utm_medium=paid_social&utm_campaign=listicle_pris&utm_content=pris_a_loyal",
  );
  // A client-side link, as all the article's links to the form are.
  await page
    .getByRole("article")
    .getByRole("link", { name: "Få op til 3 tilbud", exact: true })
    .click();
  await expect(page).toHaveURL(/\/tilbud/);
  await page.getByRole("checkbox", { name: "Rejse" }).check();
  await next(page);
  await fillTravel(page);
  await fillContact(page);
  await page.getByRole("checkbox", { name: /blive kontaktet med tilbud/ }).check();
  await page.getByRole("button", { name: /Send forespørgsel/ }).click();
  await expect(page).toHaveURL(/\/tilbud\/tak/);

  expect(bodies).toHaveLength(1);
  expect(bodies[0]).toMatchObject({
    attribution: {
      utm_source: "meta",
      utm_medium: "paid_social",
      utm_campaign: "listicle_pris",
      utm_content: "pris_a_loyal",
      landing_page: "/artikel/derfor-stiger-din-forsikring",
    },
  });
});

test("on desktop the column next to the form adds and removes insurances", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "The column is desktop only.");
  await page.goto("/tilbud?forsikring=bil&trin=videre");
  const column = page.getByRole("complementary", { name: "Din forespørgsel" });
  const steps = column.getByRole("list", { name: "Trin" }).getByRole("listitem");
  await expect(steps).toHaveCount(2);
  await expect(steps.first()).toContainText("Bil");

  await column.getByRole("button", { name: "Tilføj forsikring" }).click();
  await column.getByRole("button", { name: "Rejse (tilføj)" }).click();
  await expect(steps).toHaveCount(3);
  await expect(steps.nth(1)).toContainText("Rejse");
  await expect(page.getByRole("heading", { name: "Bilforsikring", exact: true })).toBeVisible();

  await column.getByRole("button", { name: "Fjern Rejse" }).click();
  await expect(steps).toHaveCount(2);
  // The step being filled in cannot be removed from here.
  await expect(column.getByRole("button", { name: "Fjern Bil" })).toHaveCount(0);
});

test("on phones a button at the top opens the chosen insurances in a sheet", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "desktop", "The sheet is for phones and tablets.");
  await page.goto("/tilbud?forsikring=bil&trin=videre");
  await page.getByRole("button", { name: /1 forsikring/ }).click();
  const sheet = page.getByRole("dialog", { name: "Din forespørgsel" });
  const steps = sheet.getByRole("list", { name: "Trin" }).getByRole("listitem");
  await expect(steps).toHaveCount(2);

  // The other types are shown at once; adding one keeps the sheet open.
  await sheet.getByRole("button", { name: "Rejse (tilføj)" }).click();
  await expect(steps).toHaveCount(3);
  await sheet.getByRole("button", { name: "Fjern Rejse" }).click();
  await expect(steps).toHaveCount(2);

  await sheet.getByRole("button", { name: "Fortsæt" }).click();
  await expect(sheet).toBeHidden();
  await expect(page.getByRole("button", { name: /1 forsikring/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Bilforsikring", exact: true })).toBeVisible();
});

test("the car page finds the car and opens the form with the plate filled in", async ({ page }) => {
  await page.goto("/bilforsikring");
  const check = page.locator("#tjek-din-bil");
  await check.getByLabel("Skriv din nummerplade").fill("ab 12 345");
  await check.getByRole("button", { name: "Find min bil" }).click();
  await expect(check.getByText("Toyota Yaris 1.0 (2018)")).toBeVisible();
  await check.getByRole("button", { name: "Få tilbud på bilforsikring" }).click();

  await expect(page.getByRole("heading", { name: "Bilforsikring", exact: true })).toBeVisible();
  await expect(page.getByLabel("Nummerplade", { exact: true })).toHaveValue("AB12345");
  // The plate went through sessionStorage, never the URL, and is used once.
  expect(page.url()).not.toContain("AB12345");
  expect(await page.evaluate(() => sessionStorage.getItem("hero-insurance:prefill-plate"))).toBeNull();
});

test("the floating button on a landing page opens the form with its type", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "The button is only on phones.");
  await page.goto("/lejlighedsforsikring");
  await page.locator("footer").scrollIntoViewIfNeeded();
  await page.locator("#overblik").scrollIntoViewIfNeeded();
  const button = page.locator("div.fixed").getByRole("link", { name: "Få tilbud" });
  await expect(button).toHaveAttribute("href", "/tilbud?forsikring=indbo");
  await button.click();
  await expect(page).toHaveURL(/\?trin=indbo$/);
});

test("the form says who can contact you, on the first step only", async ({ page }) => {
  await page.goto("/tilbud");
  const partners = page.getByRole("link", { name: "Se, hvem der kan kontakte dig" });
  await expect(partners).toHaveAttribute("href", "/partnere");
  await page.goto("/tilbud?forsikring=bil");
  await expect(page).toHaveURL(/\?trin=bil$/);
  await expect(page.getByRole("heading", { name: "Bilforsikring", exact: true })).toBeVisible();
  await expect(partners).toBeHidden();
});

test("the old car ad address leads to the car page, and an unknown plate can continue", async ({ page }) => {
  await page.goto("/bil?utm_source=meta");
  await expect(page).toHaveURL(/\/bilforsikring\?utm_source=meta$/);
  const check = page.locator("#tjek-din-bil");
  await check.getByLabel("Skriv din nummerplade").fill("ZZ99999");
  await check.getByRole("button", { name: "Find min bil" }).click();
  await expect(check.getByText("Vi kan ikke finde ZZ99999")).toBeVisible();
  await check.getByRole("button", { name: "fortsæt uden nummerplade" }).click();
  await expect(page.getByRole("heading", { name: "Bilforsikring", exact: true })).toBeVisible();
});

test("a car link starts on the car step: locked button, model list and more offers", async ({ page }, testInfo) => {
  await page.goto("/tilbud?forsikring=bil");
  await expect(page).toHaveURL(/\?trin=bil$/);
  if (testInfo.project.name === "mobile") {
    // Only the car and the contact step are counted.
    await expect(page.getByText("Trin 1 af 2")).toBeVisible();
  }

  // Locked look until the required fields are filled; a click shows why.
  const nextButton = page.getByRole("button", { name: "Næste" });
  await expect(nextButton).toHaveAttribute("data-incomplete", "true");
  await nextButton.click();
  await expect(page.locator("form").getByRole("alert").first()).toHaveText("Udfyld feltet.");

  // Without a plate: make, then the model from a list that follows the make.
  await page.getByRole("radio", { name: "Nej" }).click();
  await page.getByLabel("Mærke", { exact: true }).selectOption("toyota");
  const model = page.getByRole("combobox", { name: "Model" });
  await model.fill("yar");
  await page.getByRole("option", { name: "Yaris Cross" }).click();
  await expect(model).toHaveValue("Yaris Cross");
  await expect(nextButton).not.toHaveAttribute("data-incomplete", "true");

  // A model that is not on the list can be typed.
  await model.click();
  await page.getByRole("option", { name: "Anden model" }).click();
  const typed = page.getByLabel("Model", { exact: true });
  await expect(typed).toHaveValue("");
  await expect(nextButton).toHaveAttribute("data-incomplete", "true");
  await typed.fill("Yaris GR");
  await expect(nextButton).not.toHaveAttribute("data-incomplete", "true");

  // "Vil du også have tilbud på?": Indbo and Ulykke as checkboxes.
  const more = page.getByRole("region", { name: "Vil du også have tilbud på?" });
  const contents = more.getByRole("checkbox", { name: /Indbo/ });
  await expect(more.getByRole("checkbox", { name: /Ulykke/ })).toBeVisible();
  await contents.click();
  await expect(contents).toBeChecked();

  await nextButton.click();
  await expect(page.getByRole("heading", { name: "Indboforsikring" })).toBeVisible();
});

