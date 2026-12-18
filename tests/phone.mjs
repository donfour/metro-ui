import assert from "node:assert/strict";
import { chromium } from "playwright-core";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
});
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  page.setDefaultTimeout(3500);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const settled = () => page.locator('.screen > [aria-busy="false"]').waitFor();
  const tap = async (name) => {
    await settled();
    await page.getByRole("button", { name, exact: true }).tap();
  };
  const route = (name) => page.waitForURL("**/#" + name);
  const url = process.env.TEST_URL || "http://127.0.0.1:3000/";
  await page.goto(new URL("phone/", url).href);
  await page.locator(".mosaic img").first().waitFor();
  await page.waitForFunction(() =>
    Array.from(document.images).every(
      (img) => img.complete && img.naturalWidth > 0,
    ),
  );
  const cdp = await page.context().newCDPSession(page);
  async function swipe(y) {
    await settled();
    for (const [type, x] of [
      ["touchStart", 300],
      ["touchMove", 200],
      ["touchMove", 80],
      ["touchEnd", 0],
    ]) {
      await cdp.send("Input.dispatchTouchEvent", {
        timestamp: Date.now() / 1000,
        type,
        touchPoints: x ? [{ x, y }] : [],
      });
      await page.waitForTimeout(90);
    }
  }
  await swipe(250);
  await route("Apps");
  await settled();
  await tap("People");
  await route("People");
  await settled();
  for (const name of ["Sofia Reed", "Evan Brooks"]) {
    await page.getByText(name, { exact: true }).waitFor();
  }
  await swipe(190);
  await page.getByRole("tab", { name: "recent", selected: true }).waitFor();
  await tap("Start");
  await tap("Settings");
  await tap("Magenta");
  await tap("show Start");
  await settled();
  for (const name of [
    "Phone",
    "Calendar",
    "Music",
    "Camera",
    "Settings",
    "Calculator",
    "People",
    "People .mosaic",
  ]) {
    assert.equal(
      await page
        .locator(".wp-tile." + name)
        .evaluate((el) => getComputedStyle(el).backgroundColor),
      "rgb(216, 0, 115)",
      name + " should follow the selected accent",
    );
  }
  await tap("Photos");
  await tap("Photo 2");
  await tap("pin to Start");
  assert.equal(
    await page
      .locator(".wp-tile.Photos [aria-hidden=false] img")
      .getAttribute("src"),
    new URL("lake.jpg", url).pathname,
  );
  await tap("Messaging");
  await settled();
  await page.locator(".row").first().tap();
  await settled();
  await page.getByPlaceholder("type a message").fill("See you there");
  await tap("Send locally");
  await page.getByText("See you there").waitFor();
  await tap("Back");
  await route("Messaging");
  await tap("Start");
  await tap("Calculator");
  for (const key of ["2", "+", "4", "="]) await tap(key);
  assert.equal(await page.locator(".calc-out").textContent(), "6");
  await tap("Start");
  await tap("Music");
  await tap("play");
  await tap("next");
  await tap("pause");
  await tap("Start");
  await settled();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 568 });
  for (const name of [
    "Phone",
    "Mail",
    "Camera",
    "Calendar",
    "Weather",
    "Clock",
    "Notes",
    "Settings",
    "Photos",
    "People",
    "Messaging",
    "Calculator",
    "Music",
  ]) {
    await tap(name);
    await route(name);
    await settled();
    await page.locator(".app").waitFor();
    assert.ok(
      await page.evaluate(
        () => document.querySelector(".screen").scrollWidth <= innerWidth + 1,
      ),
      name + " overflows",
    );
    await tap("Start");
  }
  assert.deepEqual(errors, []);
  console.log(
    "Mobile app tiles, Start swipe, Pivot, theme, photo, messages, calculator and music passed",
  );
} finally {
  await browser.close();
}
