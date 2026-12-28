import { expect, test, type Page } from "@playwright/test";

/** The checklist and the date calculator in the guides, and the way from them to the form. */

test.beforeEach(async ({ context }) => {
  await context.addCookies([
    { name: "hi_consent", value: "v1.marketing-0", url: "http://localhost:3100" },
  ]);
});

const tick = (page: Page, name: string) =>
  page.getByText(name, { exact: true }).and(page.locator("label")).click();

test("the checklist follows the answers and opens the form with them chosen", async ({ page }) => {
  await page.goto("/guide/forsikringstjek");
  const check = page.getByRole("region", { name: "Tag dit forsikringstjek" });
  await expect(check.getByRole("link", { name: "Få tilbud" })).toHaveAttribute("href", "/tilbud");

  await tick(page, "Ejerbolig");
  await tick(page, "Elbil");
  await tick(page, "Kæledyr");
  await expect(check.getByText("Din liste: 1 lovpligtig og 4 typisk relevante")).toBeVisible();
  await check.getByRole("group", { name: "Har du hund?" }).getByText("Ja").click();
  await expect(check.getByText("Din liste: 2 lovpligtige og 4 typisk relevante")).toBeVisible();
  await expect(check.getByText("Ansvarsforsikring til hunden")).toBeVisible();

  await tick(page, "Intet køretøj");
  await expect(check.getByText("Din liste: 1 lovpligtig og 3 typisk relevante")).toBeVisible();
  await tick(page, "Bil");
  await expect(check.getByRole("checkbox", { name: "Intet køretøj" })).not.toBeChecked();

  const button = check.getByRole("link", { name: "Få tilbud" });
  await expect(button).toHaveAttribute("href", "/tilbud?forsikring=indbo%2Chus%2Cbil%2Cdyr");
  await button.click();
  // The choice is made, so the form opens on the first insurance.
  await expect(page).toHaveURL(/\/tilbud\?trin=/);
});

test("the checklist works from the keyboard", async ({ page }) => {
  await page.goto("/guide/forsikringstjek");
  await page.getByRole("radio", { name: "Ejerbolig" }).focus();
  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("radio", { name: "Andelsbolig" })).toBeChecked();
});

test("the calculator gives the dates in the visitor's own calendar", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 28, 12));
  await page.goto("/guide/hvornaar-skifte-forsikring#opsigelse");
  const form = page.getByRole("form", { name: "Beregn din seneste opsigelsesdato" });
  const cases = [
    ["1", "januar", "1. december 2027", "1. januar 2028"],
    ["1", "marts", "1. februar 2027", "1. marts 2027"],
    ["31", "december", "30. november 2027", "31. december 2027"],
    ["30", "april", "30. marts 2027", "30. april 2027"],
    ["29", "februar", "28. januar 2027", "28. februar 2027"],
  ];
  for (const [day, month, latest, end] of cases) {
    await form.getByLabel("Dag", { exact: true }).selectOption(day);
    await form.getByLabel("Måned", { exact: true }).selectOption(month);
    await expect(page.getByText(latest, { exact: true })).toBeVisible();
    await expect(page.getByText(`Så stopper forsikringen ${end}.`)).toBeVisible();
  }
  await form.getByLabel("Dag", { exact: true }).selectOption("31");
  await expect(page.getByText("Den dato findes ikke.")).toBeVisible();

  await tick(page, "Med kort varsel (30 dage til udgangen af en måned)");
  await tick(page, "Nej");
  await expect(page.getByText("2. januar 2027", { exact: true })).toBeVisible();
  await expect(page.getByText("Så stopper forsikringen 1. februar 2027.")).toBeVisible();
  await expect(page.getByText(/typisk højere det første år/)).toBeVisible();
});

test("the button that follows along on the phone opens the same form as the page", async ({ page, isMobile }) => {
  test.skip(!isMobile, "only on phones");
  for (const [path, query] of [
    ["/forsikring-ved-boligkoeb", "hus%2Cejerskifte%2Cindbo"],
    ["/forsikring-til-ny-bil", "bil"],
    ["/forsikring-ved-sammenflytning", "indbo%2Cbil%2Culykke-sundhed"],
  ]) {
    await page.goto(path);
    await page.evaluate(() => window.scrollTo(0, 1500));
    await expect(page.locator("a.pointer-events-auto")).toHaveAttribute("href", `/tilbud?forsikring=${query}`);
  }
});
