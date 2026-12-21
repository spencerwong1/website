import { expect, test } from "@playwright/test";

// The score sheet's Section field says what each project is, on every size.
const sections = {
  liftature: "RAG LLM assistant",
  folio: "iOS app",
  dropfinder: "Web app · Spotify API",
  ezmail: "Web app · OpenAI API",
  cryptokraker: "Python trading bot",
  chess: "Interactive web portfolio",
};

for (const [id, text] of Object.entries(sections)) {
  test(`${id} shows its section on the score sheet`, async ({ page }) => {
    await page.goto(`./#${id}`);
    const section = page.locator("#section");
    await expect(section).toHaveText(text);
    await expect(section).toBeVisible();
    await expect(page.locator(".field.section .label")).toBeVisible();

    // It stays visible, and on the sheet, at the end of the story.
    for (let k = 0; k < 4; k++) await page.keyboard.press("ArrowUp");
    await expect(page.locator(".pawn")).toHaveClass(/\bup\b/);
    await expect(section).toBeInViewport({ ratio: 1 });
  });
}
