import { expect, test } from "@playwright/test";

// Fails the test if focus ever falls to <body> while the story is played by keyboard.
async function expectFocusNotOnBody(page, label) {
  const onBody = await page.evaluate(() => !document.activeElement || document.activeElement === document.body);
  expect(onBody, `focus fell to <body> ${label}`).toBe(false);
}

test("the story can be played with the keyboard alone, and focus never drops", async ({ page }) => {
  await page.goto("./");
  await page.locator('a.tile[href="#liftature"]').focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#event")).toBeFocused();

  // Forward Tab from the event title reaches the arrow without leaving the game.
  const arrow = page.locator("#arrow");
  for (let presses = 0; presses < 5; presses++) {
    if (await arrow.evaluate((el) => el === document.activeElement)) break;
    await page.keyboard.press("Tab");
    await expect(page.locator("#game")).toContainText("Liftature");
  }
  await expect(arrow).toBeFocused();

  for (let k = 0; k < 4; k++) {
    await page.keyboard.press("Enter");
    await expectFocusNotOnBody(page, `after move ${k + 1}`);
    if (k < 3) {
      await expect(arrow).toBeFocused();
      await expect(arrow).not.toHaveClass(/moving/);
    }
  }

  await expect(page.locator(".pawn")).toHaveClass(/\bup\b/);
  await expect(page.locator("#again")).toBeFocused();

  await page.keyboard.press("ArrowDown");
  await expect(arrow).toBeVisible();
  await expect(arrow).toBeFocused();
});

test("the project link is hidden until the story ends", async ({ page }) => {
  await page.goto("./#liftature");
  const link = page.locator("#project-link");
  await expect(link).toBeHidden();
  for (let k = 0; k < 3; k++) {
    await page.keyboard.press("ArrowUp");
    await expect(link).toBeHidden();
  }
  await page.keyboard.press("ArrowUp");
  await expect(link).toBeVisible();
  await expect(link).toHaveText("Try Liftature");
  await expect(link).toHaveAttribute("href", "https://liftature.streamlit.app");

  await page.keyboard.press("ArrowDown");
  await expect(link).toBeHidden();
});

test("a project with no link never shows one", async ({ page }) => {
  await page.goto("./#cryptokraker");
  for (let k = 0; k < 4; k++) await page.keyboard.press("ArrowUp");
  await expect(page.locator("#result")).toHaveText("1–0");
  await expect(page.locator("#project-link")).toBeHidden();
});

test.describe("with reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("the arrow stays visible right after a move", async ({ page }) => {
    await page.goto("./#folio");
    const arrow = page.locator("#arrow");
    await arrow.click();
    // Checked at once, well inside the 600ms the arrow hides for with motion.
    const state = await arrow.evaluate((el) => ({
      moving: el.classList.contains("moving"),
      opacity: getComputedStyle(el).opacity,
    }));
    expect(state).toEqual({ moving: false, opacity: "1" });
    await arrow.click({ timeout: 300 });
    await expect(page.locator("#moves tr").nth(1)).toHaveClass(/\bnow\b/);
  });
});

test("tile titles keep quotes in the lead intact", async ({ page }) => {
  // Serve script.js with a lead that has quotes and markup in it.
  const lead = 'Gym advice "from real research" & <b>papers</b>';
  await page.route("**/script.js", async (route) => {
    const body = (await (await route.fetch()).text()).replace(
      'lead: "Gym advice from real research, with a link to every paper."',
      `lead: ${JSON.stringify(lead)}`,
    );
    expect(body).toContain(JSON.stringify(lead));
    await route.fulfill({ body, contentType: "text/javascript" });
  });
  await page.goto("./");
  const tile = page.locator('a.tile[href="#liftature"]');
  await expect(tile).toHaveAttribute("title", lead);
  await expect(tile.locator("b")).toHaveText("Liftature");
  await expect(page.locator("a.tile")).toHaveCount(6);
});

test("the page language is Australian English", async ({ page }) => {
  await page.goto("./");
  await expect(page.locator("html")).toHaveAttribute("lang", "en-AU");
});
