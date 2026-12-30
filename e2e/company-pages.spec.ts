import { expect, test } from "@playwright/test";

/** The pages about named insurers must have no way into the form (lib/quote-free-pages.ts). */
for (const path of [
  "/guide/tryg-eller-alka",
  "/guide/if-topdanmark-eller-gf",
  "/guide/forsikringsbetingelser",
]) {
  test(`${path} has no form link anywhere`, async ({ page, context, baseURL }) => {
    await context.addCookies([
      { name: "hi_consent", value: "v1.marketing-0", url: baseURL ?? "http://localhost:3100" },
    ]);
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Vores egen interesse" })).toBeVisible();

    // Open the menu too: its links are only in the page while it is open.
    const burger = page.getByRole("button", { name: "Åbn menu" });
    if (await burger.isVisible()) await burger.click();
    else await page.getByRole("button", { name: "Forsikringer" }).click();
    await expect(page.locator('a[href="/bilforsikring"]').first()).toBeVisible();
    await expect(page.locator('a[href^="/tilbud"]')).toHaveCount(0);
    await page.keyboard.press("Escape");

    // The floating button and the chat show after scrolling.
    await page.evaluate(() => window.scrollTo(0, 700));
    await page.waitForTimeout(500);
    await expect(page.locator('a[href^="/tilbud"]')).toHaveCount(0);
    await expect(page.locator("#guidet-chat")).toHaveCount(0);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  });
}

test("other guides keep their form links", async ({ page }) => {
  await page.goto("/guide/samlerabat");
  expect(await page.locator('a[href^="/tilbud"]').count()).toBeGreaterThan(0);
});

test("the terms follow the chosen insurance and insurers", async ({ page, context, baseURL }) => {
  await context.addCookies([
    { name: "hi_consent", value: "v1.marketing-0", url: baseURL ?? "http://localhost:3100" },
  ]);
  await page.goto("/guide/forsikringsbetingelser");
  const points = page.getByRole("list", { name: "Punkter" }).getByRole("listitem");
  await expect(points.first()).toContainText("Tryg");
  await expect(points.first()).toContainText("If (tidligere Topdanmark)");
  await expect(points.first()).not.toContainText("GF Forsikring");

  await page.getByText("GF Forsikring", { exact: true }).first().click();
  await expect(points.first()).toContainText("GF Forsikring");

  await page.getByText("Bilforsikring", { exact: true }).first().click();
  await expect(points.filter({ hasText: "Det betyder delkasko" })).toHaveCount(1);
  await expect(points.filter({ hasText: "Cyklen bliver stjålet" })).toHaveCount(0);

  const all = await points.count();
  await page.getByText("Vis kun punkter, hvor dækningen er placeret forskelligt").click();
  expect(await points.count()).toBeLessThan(all);

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
});
