import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Layout checks at awkward sizes: landscape phones, a portrait tablet, a laptop
// at 200% zoom and the narrowest phone. They set their own viewport, so they
// run once, in the desktop project.

const axeTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

const sizes = [
  { name: "landscape phone", width: 915, height: 412, mobile: true },
  { name: "portrait tablet", width: 768, height: 1024 },
  { name: "laptop at 200% zoom", width: 720, height: 450 },
  { name: "narrow phone", width: 320, height: 568, mobile: true },
];

// Overflow of an element, down and sideways. Zero or less means no scrolling.
function overflowOf(page, selector) {
  return page.locator(selector).evaluate((el) => ({
    down: el.scrollHeight - el.clientHeight,
    sideways: el.scrollWidth - el.clientWidth,
  }));
}

async function expectNoPageScroll(page) {
  for (const selector of ["html", "body", "main"]) {
    const { down, sideways } = await overflowOf(page, selector);
    expect(down, `${selector} scrolls down`).toBeLessThanOrEqual(0);
    expect(sideways, `${selector} scrolls sideways`).toBeLessThanOrEqual(0);
  }
}

// Every element in the selector fits inside the viewport.
async function expectOnScreen(page, selector) {
  const boxes = await page.locator(selector).evaluateAll((els) =>
    els.map((el) => {
      const r = el.getBoundingClientRect();
      return { top: r.top, bottom: r.bottom, left: r.left, right: r.right };
    }),
  );
  const { width, height } = page.viewportSize();
  for (const box of boxes) {
    expect(box.top, `${selector} top`).toBeGreaterThanOrEqual(0);
    expect(box.left, `${selector} left`).toBeGreaterThanOrEqual(0);
    expect(box.bottom, `${selector} bottom`).toBeLessThanOrEqual(height + 0.5);
    expect(box.right, `${selector} right`).toBeLessThanOrEqual(width + 0.5);
  }
}

async function clickArrow(page) {
  const arrow = page.locator("#arrow");
  await expect(arrow).toBeVisible();
  await expect(arrow).not.toHaveClass(/moving/);
  await arrow.click();
}

test.describe("awkward screen sizes", () => {
  test.beforeEach(() => test.skip(test.info().project.name !== "desktop", "Sets its own viewport"));

  for (const { name, width, height, mobile } of sizes) {
    test.describe(`${name} (${width}×${height})`, () => {
      test.use({ viewport: { width, height }, isMobile: !!mobile, hasTouch: !!mobile });

      test("home fits on screen", async ({ page }) => {
        await page.goto("./");
        await page.evaluate(() => document.fonts.ready);
        await expectNoPageScroll(page);
        await expectOnScreen(page, ".card");
        await expectOnScreen(page, "a.tile");
        // The card's labels fit their column, "Favourite" included.
        const wide = await page
          .locator("dt")
          .evaluateAll((dts) => dts.filter((dt) => dt.offsetParent && dt.scrollWidth > dt.clientWidth).length);
        expect(wide, "dt wider than its box").toBe(0);
      });

      for (const id of ["liftature", "cryptokraker"]) {
        test(`${id} end state fits on screen`, async ({ page }) => {
          await page.goto(`./#${id}`);
          await page.evaluate(() => document.fonts.ready);
          for (let k = 0; k < 4; k++) await page.keyboard.press("ArrowUp");
          await expect(page.locator("#again")).toBeVisible();
          await expect(page.locator("#moves tr.writing")).toHaveCount(0);

          await expectNoPageScroll(page);
          await expectOnScreen(page, ".sheet");
          await expectOnScreen(page, ".pawn");
          const sheet = await overflowOf(page, ".sheet");
          expect(sheet.sideways, ".sheet overflows sideways").toBeLessThanOrEqual(0);
          // Only the shortest landscape screens may scroll inside the sheet.
          if (height > 450) expect(sheet.down, ".sheet overflows").toBeLessThanOrEqual(1);
          const event = await overflowOf(page, "#event");
          expect(event.sideways, "#event is clipped").toBeLessThanOrEqual(0);
        });
      }
    });
  }
});

test.describe("on a desktop", () => {
  test.beforeEach(() => test.skip(test.info().project.name !== "desktop", "Sets its own viewport"));

  test.describe("at 1440×900", () => {
    test.use({ viewport: { width: 1440, height: 900 } });

    test("mid-story passes axe with colour contrast", async ({ page }) => {
      await page.goto("./#liftature");
      for (let k = 0; k < 2; k++) await clickArrow(page);
      await expect(page.locator("#moves tr.writing")).toHaveCount(0);
      await expect(page.locator("#arrow")).not.toHaveClass(/moving/);
      const { violations } = await new AxeBuilder({ page }).withTags(axeTags).withRules(["color-contrast"]).analyze();
      expect(violations.map(({ id, help, nodes }) => ({ id, help, at: nodes.map((n) => n.target) }))).toEqual([]);
    });

    // axe can't judge text on the see-through squares, so check the rank labels directly:
    // on every square state, over both colours of the board, they need 4.5:1.
    test("rank labels have 4.5:1 contrast on every square", async ({ page }) => {
      await page.goto("./#liftature");
      for (let k = 0; k < 2; k++) await clickArrow(page);
      const worst = await page.evaluate(() => {
        const rgba = (css) => {
          const probe = document.createElement("i");
          probe.style.color = css;
          document.body.append(probe);
          const parts = getComputedStyle(probe).color.match(/[\d.]+/g).map(Number);
          probe.remove();
          return [parts[0], parts[1], parts[2], parts[3] ?? 1];
        };
        const over = ([r, g, b, a], [R, G, B]) => [r * a + R * (1 - a), g * a + G * (1 - a), b * a + B * (1 - a)];
        const lum = (rgb) => {
          const [r, g, b] = rgb.map((v) => {
            const c = v / 255;
            return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
          });
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        const ratio = (a, b) => {
          const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
          return (hi + 0.05) / (lo + 0.05);
        };
        const root = getComputedStyle(document.documentElement);
        const boards = ["--paper", "--tint"].map((name) => rgba(root.getPropertyValue(name)));
        const squares = [".square.passed", ".square.here"].map((sel) =>
          rgba(getComputedStyle(document.querySelector(sel)).backgroundColor),
        );
        const text = rgba(getComputedStyle(document.querySelector(".coord")).color);
        let min = Infinity;
        for (const board of boards) {
          for (const square of [[...board, 0], ...squares]) {
            const bg = over(square, board);
            min = Math.min(min, ratio(over(text, bg), bg));
          }
        }
        return min;
      });
      expect(worst).toBeGreaterThanOrEqual(4.5);
    });

    test("the arrow's focus ring stays while only its icon hides", async ({ page }) => {
      await page.goto("./#liftature");
      const arrow = page.locator("#arrow");
      await arrow.focus();
      await page.keyboard.press("Enter");
      // On the very next frame the icon is gone, but the button and its outline are not.
      const state = await arrow.evaluate(
        (el) =>
          new Promise((resolve) =>
            requestAnimationFrame(() => {
              const button = getComputedStyle(el);
              resolve({
                moving: el.classList.contains("moving"),
                icon: getComputedStyle(el.querySelector("svg")).opacity,
                button: button.opacity,
                outline: button.outlineStyle,
              });
            }),
          ),
      );
      expect(state).toEqual({ moving: true, icon: "0", button: "1", outline: "solid" });
      await expect(arrow).not.toHaveClass(/moving/);
    });
  });

  test.describe("at 1280×720", () => {
    test.use({ viewport: { width: 1280, height: 720 } });

    // The controls row may be empty mid-story (no link until the end), and then
    // holds the button and the link: the sheet must stay put either way.
    test("the sheet does not jump when the last move is played", async ({ page }) => {
      await page.goto("./#liftature");
      for (let k = 0; k < 3; k++) await clickArrow(page);
      await expect(page.locator("#moves tr.writing")).toHaveCount(0);
      const sheetTop = () => page.locator(".sheet").evaluate((el) => el.getBoundingClientRect().top);

      const withLink = await sheetTop();
      await page.locator(".controls > *").evaluateAll((els) => els.forEach((el) => (el.hidden = true)));
      const empty = await sheetTop();
      expect(Math.abs(empty - withLink), "sheet moved when the controls emptied").toBeLessThanOrEqual(1);

      await clickArrow(page);
      await expect(page.locator("#again")).toBeVisible();
      await expect(page.locator("#moves tr.writing")).toHaveCount(0);
      expect(Math.abs((await sheetTop()) - empty), "sheet moved at the last move").toBeLessThanOrEqual(1);

      await page.locator("#project-link").evaluate((el) => (el.hidden = false));
      expect(Math.abs((await sheetTop()) - empty), "sheet moved when the link appeared").toBeLessThanOrEqual(1);
    });
  });
});
