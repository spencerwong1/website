import { test, expect } from "@playwright/test";

test("the header's Resume link points to the real resume", async ({ page }) => {
  await page.goto("./");
  const resume = page.getByRole("navigation", { name: "Links" }).getByRole("link", { name: "Resume" });
  await expect(resume).toHaveAttribute("href", "https://spencerwong1.github.io/resume.pdf");
});
