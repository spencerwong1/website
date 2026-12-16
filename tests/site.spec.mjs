import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("loads with no errors or missing files", async ({ page }) => {
  const problems = [];
  page.on("pageerror", (error) => problems.push(`Script error: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error") problems.push(`Console: ${message.text()}`);
  });
  page.on("requestfailed", (request) => problems.push(`Failed: ${request.url()}`));
  page.on("response", (response) => {
    if (response.status() >= 400) problems.push(`${response.status()}: ${response.url()}`);
  });

  await page.goto("./", { waitUntil: "networkidle" });

  await expect(page).toHaveTitle(/Spencer Wong/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(problems).toEqual([]);
});

test("internal links work", async ({ page, request }) => {
  await page.goto("./");
  const links = await page.locator("a[href]").evaluateAll((anchors) => anchors.map((a) => a.href));
  const origin = new URL(page.url()).origin;
  for (const link of new Set(links.filter((href) => new URL(href).origin === origin))) {
    expect((await request.get(link)).status(), link).toBe(200);
  }
});

test("does not scroll sideways", async ({ page }) => {
  await page.goto("./");
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test("has no WCAG A or AA accessibility violations", async ({ page }) => {
  await page.goto("./");
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(violations.map(({ id, help, nodes }) => ({ id, help, at: nodes.map((n) => n.target) }))).toEqual([]);
});
