import assert from "node:assert/strict";
import { chromium } from "playwright-core";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
});
const base = process.env.TEST_URL || "http://127.0.0.1:3000/";
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const settled = () => page.locator('[aria-busy="false"]').waitFor();
  const press = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  async function frames() {
    await page.locator('[aria-busy="true"]').waitFor();
    return page.evaluate(() =>
      document.getAnimations().map((a) => {
        const element = a.effect.target;
        const { duration, delay } = a.effect.getTiming();
        return {
          label: element.getAttribute("aria-label"),
          tile: element.classList.contains("wp-tile"),
          title: element.dataset.metroTitle,
          duration,
          delay,
        };
      }),
    );
  }
  await page.goto(new URL("phone/", base).href);
  await press("Messaging");
  const launch = await frames();
  const tiles = launch.filter((f) => f.duration === 128);
  const tapped = tiles.find((f) => f.label === "Messaging");
  assert.ok(tapped);
  const rest = tiles.filter((f) => f !== tapped);
  assert.ok(
    Math.abs(tapped.delay - Math.max(...rest.map((t) => t.delay)) - 150) < 0.01,
  );
  // The All Apps link can also be visible below the last row of tiles.
  const firstTile = rest
    .filter((f) => f.tile)
    .sort((a, b) => a.delay - b.delay)[0];
  assert.equal(firstTile.label, "Settings");
  const rows = launch.filter((f) => f.duration === 180);
  assert.ok(
    rows.length >= 6 &&
      Math.min(...rows.map((f) => f.delay)) >= tapped.delay + 128,
  );
  await settled();
  await page.locator(".row").first().click();
  const thread = await frames();
  assert.ok(thread.some((f) => f.title === "Maya Chen" && f.duration === 350));
  await settled();
  await press("Back");
  assert.ok((await frames()).some((f) => f.duration === 150));
  await settled();
  await press("Back");
  const returning = await frames();
  assert.ok(
    returning.some((f) => f.label === "Messaging" && f.duration === 300),
  );
  await settled();
  await press("People");
  await frames();
  await press("Start");
  await page.waitForURL("**/#Start");
  await settled();
  assert.equal(await page.locator("[data-metro-pane]").count(), 1);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await press("Settings");
  await page.getByRole("heading", { name: "theme" }).waitFor();
  assert.equal(await page.locator("[data-metro-pane]").count(), 1);
  assert.equal(
    await page
      .locator(".screen")
      .evaluate((el) => el.getAnimations({ subtree: true }).length),
    0,
  );
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(base + "#metro-transition");
  await page.getByLabel("Slow motion").check();
  await press("Mail");
  assert.ok(
    (await frames()).some((f) => Math.abs(f.duration - 128 / 0.35) < 0.01),
  );
  await settled();
  await press("back");
  await settled();
  assert.deepEqual(errors, []);
  console.log(
    "Start, return, continuum, interruption, reduced motion and slow motion passed",
  );
} finally {
  await browser.close();
}
