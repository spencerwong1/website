import { test, expect } from "@playwright/test";

// The arrow jumps to the next square the moment it is clicked. Nothing should
// show on that square (the one above the pointer) until the pawn lands and the
// arrow's icon fades back in: not the button's hover tint, and not the square.
test("hovering then clicking the arrow doesn't flash the square above", async ({ page }) => {
  await page.goto("./#liftature");
  const arrow = page.locator("#arrow");
  await expect(arrow).not.toHaveClass(/moving/);
  const box = await arrow.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);

  // Where a pointer can hover, the tint must be showing first, or the check below proves nothing.
  const hovers = await page.evaluate(() => matchMedia("(hover: hover)").matches);
  if (hovers) await expect(arrow).not.toHaveCSS("background-color", "rgba(0, 0, 0, 0)");

  // Log every frame from the click until the icon starts to fade back in.
  await page.evaluate(() => {
    const el = document.getElementById("arrow");
    const above = document.querySelector('.square[data-step="1"]');
    window.arrowFrames = [];
    window.arrowFramesDone = new Promise((resolve) => {
      const sample = () => {
        if (el.classList.contains("moving")) {
          window.arrowFrames.push({
            button: getComputedStyle(el).backgroundColor,
            square: getComputedStyle(above).opacity,
          });
        } else if (window.arrowFrames.length) {
          return resolve();
        }
        requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
    });
  });
  await page.mouse.down();
  await page.mouse.up();
  await page.evaluate(() => window.arrowFramesDone);
  const frames = await page.evaluate(() => window.arrowFrames);

  expect(frames.length).toBeGreaterThan(5);
  // Any alpha above 0 on the button's background is a visible tint.
  const alpha = (color) => Number(/rgba\(.*,\s*([\d.]+)\)/.exec(color)?.[1] ?? 1);
  const flashes = frames.filter((f) => alpha(f.button) > 0 || f.square !== "0");
  expect(flashes).toEqual([]);
});
