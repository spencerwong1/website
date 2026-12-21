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

// --- The board, the pawn and the score sheet ---

const projectNames = [
  ["liftature", "Liftature"],
  ["folio", "Folio"],
  ["dropfinder", "Dropfinder"],
  ["ezmail", "Ez-mail"],
  ["cryptokraker", "CryptoKraker"],
  ["chess", "Chess"],
];

const axeTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

// Overflow of html, main and body, down and sideways. Zero or less means no scrolling.
async function pageOverflow(page) {
  return page.evaluate(() =>
    ["html", "main", "body"].map((selector) => {
      const el = document.querySelector(selector);
      return {
        selector,
        down: el.scrollHeight - el.clientHeight,
        sideways: el.scrollWidth - el.clientWidth,
      };
    }),
  );
}

async function expectNoPageScroll(page) {
  for (const { selector, down, sideways } of await pageOverflow(page)) {
    expect(down, `${selector} scrolls down`).toBeLessThanOrEqual(0);
    expect(sideways, `${selector} scrolls sideways`).toBeLessThanOrEqual(0);
  }
}

// The arrow hides for about 600ms after each move, so wait until it can be clicked again.
async function clickArrow(page) {
  const arrow = page.locator("#arrow");
  await expect(arrow).toBeVisible();
  await expect(arrow).toBeEnabled();
  await expect(arrow).not.toHaveClass(/moving/);
  await arrow.click();
}

async function nowRow(page) {
  return page.locator("#moves tr").evaluateAll((rows) => rows.findIndex((row) => row.classList.contains("now")));
}

test("home shows six project tiles and does not scroll", async ({ page }) => {
  await page.goto("./");
  const tiles = page.locator("a.tile");
  await expect(tiles).toHaveCount(6);
  for (const tile of await tiles.all()) await expect(tile).toBeVisible();
  await expectNoPageScroll(page);
});

for (const [id, name] of projectNames) {
  test(`${name}: opens from its tile and promotes after four moves`, async ({ page }) => {
    await page.goto("./");
    await page.locator(`a.tile[href="#${id}"]`).click();
    await expect(page).toHaveURL(new RegExp(`#${id}$`));
    await expect(page.locator("#event")).toBeVisible();
    await expect(page.locator("#event")).toHaveText(name);
    await expect(page.locator("#moves tr")).toHaveCount(4);

    for (let k = 0; k < 4; k++) await clickArrow(page);

    await expect(page.locator(".pawn")).toHaveClass(/\bup\b/);
    await expect(page.locator("#result")).toHaveText("1–0");
    await expect(page.locator("#again")).toBeVisible();
    await expect(page.locator("#arrow")).toBeHidden();

    // Let the last note finish writing before measuring.
    await expect(page.locator("#moves tr.writing")).toHaveCount(0);
    const sheet = await page.locator(".sheet").evaluate((el) => el.scrollHeight - el.clientHeight);
    expect(sheet, ".sheet overflows").toBeLessThanOrEqual(1);
    await expectNoPageScroll(page);
  });
}

test("arrow keys move the pawn and Escape returns home", async ({ page }) => {
  await page.goto("./");
  await page.locator('a.tile[href="#dropfinder"]').click();
  await expect(page.locator("#event")).toHaveText("Dropfinder");
  expect(await nowRow(page)).toBe(-1);

  await page.keyboard.press("ArrowUp");
  expect(await nowRow(page)).toBe(0);
  await page.keyboard.press("ArrowUp");
  expect(await nowRow(page)).toBe(1);
  await expect(page.locator("#moves tr").nth(2)).toHaveClass(/\blater\b/);
  await expect(page.locator("#moves tr").nth(3)).toHaveClass(/\blater\b/);

  await page.keyboard.press("ArrowDown");
  expect(await nowRow(page)).toBe(0);
  await expect(page.locator("#moves tr").nth(1)).toHaveClass(/\blater\b/);

  await page.keyboard.press("Escape");
  await expect(page.locator("#home")).toBeVisible();
  await expect(page.locator("#game")).toBeHidden();
  await expect(page.locator('a.tile[href="#dropfinder"]')).toBeFocused();
});

test("clicking a passed square jumps back to that move", async ({ page }) => {
  await page.goto("./#ezmail");
  for (let k = 0; k < 3; k++) await clickArrow(page);
  expect(await nowRow(page)).toBe(2);

  const passed = page.locator('.square.passed[data-step="0"]');
  await expect(passed).toHaveCount(1);
  await passed.click();
  expect(await nowRow(page)).toBe(0);
  await expect(page.locator(".square.here")).toHaveAttribute("data-step", "0");
});

test("a new note writes itself out, then finishes", async ({ page }) => {
  await page.goto("./#liftature");
  const row = page.locator("#moves tr").first();
  // The sheet holds every note from the start, hidden until its move is played.
  const full = await row.locator(".text").textContent();
  expect(full.length).toBeGreaterThan(0);
  await clickArrow(page);

  await page.waitForTimeout(700);
  const midWrite = await row.evaluate((tr) => {
    const rest = tr.querySelector(".unwritten");
    return tr.classList.contains("writing") || (!!rest && rest.textContent.length > 0);
  });
  expect(midWrite, "note is mid-write").toBe(true);

  await expect(row).not.toHaveClass(/\bwriting\b/, { timeout: 10_000 });
  await expect(row.locator(".unwritten")).toHaveCount(0);
  await expect(row.locator(".text")).toHaveText(full);
});

test.describe("with reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("a new note appears at once", async ({ page }) => {
    await page.goto("./#liftature");
    const row = page.locator("#moves tr").first();
    const full = await row.locator(".text").textContent();
    expect(full.length).toBeGreaterThan(0);
    await page.keyboard.press("ArrowUp");
    await expect(row).not.toHaveClass(/\bwriting\b/);
    await expect(row.locator(".unwritten")).toHaveCount(0);
    expect(await row.locator(".text").textContent()).toBe(full);
  });
});

test("opening #folio directly works, and Back returns home", async ({ page }) => {
  await page.goto("./");
  await page.goto("./#folio");
  await expect(page.locator("#game")).toBeVisible();
  await expect(page.locator("#event")).toHaveText("Folio");
  await expect(page.locator("#home")).toBeHidden();

  await page.goBack();
  await expect(page.locator("#home")).toBeVisible();
  await expect(page.locator("#game")).toBeHidden();
  await expect(page.locator("a.tile")).toHaveCount(6);
});

test("project view mid-story has no WCAG A or AA accessibility violations", async ({ page }) => {
  await page.goto("./#liftature");
  for (let k = 0; k < 2; k++) await clickArrow(page);
  await expect(page.locator("#moves tr.writing")).toHaveCount(0);
  await expect(page.locator("#arrow")).not.toHaveClass(/moving/);
  const { violations } = await new AxeBuilder({ page }).withTags(axeTags).analyze();
  expect(violations.map(({ id, help, nodes }) => ({ id, help, at: nodes.map((n) => n.target) }))).toEqual([]);
});
