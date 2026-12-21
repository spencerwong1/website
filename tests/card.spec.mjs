import { expect, test } from "@playwright/test";

// The player card: the portrait's head is centred in its brass box, the
// shoulders fill the bottom edge, and the card stays clear of the project tiles.

// Where the head's centre sits across portrait.webp (489×512): 224.5 / 489.
const HEAD_X = 0.459;
// Where the shoulders start and end on the image's bottom row: 8 / 489 and 482 / 489.
const SHOULDERS = [0.016, 0.986];

async function portrait(page) {
  return page.evaluate(
    ([headX, [from, to]]) => {
      const box = document.querySelector(".face").getBoundingClientRect();
      const img = document.querySelector(".face img");
      const r = img.getBoundingClientRect();
      const style = getComputedStyle(img);
      // Work out where object-fit and object-position draw the picture.
      let [left, top, width, height] = [r.left, r.top, r.width, r.height];
      if (style.objectFit === "cover") {
        const scale = Math.max(r.width / img.naturalWidth, r.height / img.naturalHeight);
        width = img.naturalWidth * scale;
        height = img.naturalHeight * scale;
        const [x, y] = style.objectPosition.split(" ").map((v) => parseFloat(v) / 100);
        left = r.left + (r.width - width) * x;
        top = r.top + (r.height - height) * y;
      }
      // Only the part of the picture inside the box shows.
      const shownLeft = Math.max(left, r.left, box.left);
      const shownRight = Math.min(left + width, r.right, box.right);
      return {
        headOffset: left + headX * width - (box.left + box.width / 2),
        leftGap: Math.max(left + from * width, shownLeft) - box.left,
        rightGap: box.right - Math.min(left + to * width, shownRight),
        bottomGap: box.bottom - Math.min(top + height, r.bottom),
      };
    },
    [HEAD_X, SHOULDERS],
  );
}

async function expectCardLooksRight(page) {
  await page.goto("./");
  await expect(page.locator(".face img")).toBeVisible();
  await page.locator(".face img").evaluate((img) => img.decode());

  const p = await portrait(page);
  expect(Math.abs(p.headOffset), "head is off centre").toBeLessThanOrEqual(1.5);
  expect(p.leftGap, "brass shows left of the shoulders").toBeLessThanOrEqual(0.5);
  expect(p.rightGap, "brass shows right of the shoulders").toBeLessThanOrEqual(0.5);
  expect(p.bottomGap, "brass shows below the shoulders").toBeLessThanOrEqual(0.5);

  // The card never covers a tile.
  const card = await page.locator(".card").boundingBox();
  for (const tile of await page.locator("a.tile").all()) {
    const t = await tile.boundingBox();
    const overlaps =
      card.x < t.x + t.width && t.x < card.x + card.width && card.y < t.y + t.height && t.y < card.y + card.height;
    expect(overlaps, "card overlaps a tile").toBe(false);
  }
}

test("the portrait is centred and the card clears the tiles", async ({ page }) => {
  await expectCardLooksRight(page);
});

test.describe("on short landscape and narrow phones", () => {
  test.beforeEach(() => test.skip(test.info().project.name !== "desktop", "Sets its own viewport"));

  for (const [width, height] of [
    [915, 412],
    [640, 360],
    [320, 568],
    [768, 1024],
  ]) {
    test.describe(`${width}×${height}`, () => {
      test.use({ viewport: { width, height } });

      test("the portrait is centred and the card clears the tiles", async ({ page }) => {
        await expectCardLooksRight(page);
      });
    });
  }
});
