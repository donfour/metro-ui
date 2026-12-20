import assert from "node:assert/strict";
import { chromium, webkit } from "playwright-core";

const engine = process.env.WEBKIT_PATH ? webkit : chromium;
const browser = await engine.launch({
  executablePath:
    process.env.WEBKIT_PATH || process.env.CHROMIUM_PATH || "/usr/bin/chromium",
});
const base = new URL(
  "phone/",
  process.env.TEST_URL || "http://127.0.0.1:3000/",
);
const errors = [];
const button = (page, name) => page.getByRole("button", { name, exact: true });
const dialog = (page) =>
  page.getByRole("dialog", { name: "install Metro Phone" });
const settings = (page) => button(page, "install Metro Phone");
const capture = async (page, name) => {
  if (process.env.CAPTURE_DIR)
    await page.screenshot({
      path: process.env.CAPTURE_DIR + "/" + name + ".png",
    });
};
async function visit(device, standalone = false) {
  const page = await browser.newPage({
    userAgent:
      device === "ios"
        ? "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1"
        : device === "android"
          ? "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36"
          : undefined,
    viewport: {
      width: device === "ios" ? 320 : 390,
      height: device === "ios" ? 568 : 844,
    },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(6500);
  page.on("pageerror", (e) => errors.push(e.message));
  if (standalone)
    await page.addInitScript((device) => {
      if (device === "ios")
        Object.defineProperty(navigator, "standalone", { value: true });
      else {
        const media = window.matchMedia.bind(window);
        window.matchMedia = (q) =>
          media(q === "(display-mode: standalone)" ? "all" : q);
      }
    }, device);
  await page.goto(base.href + "#Settings");
  await button(page, "show Start").waitFor();
  return page;
}
async function offer(page, outcome) {
  // Browser-owned installation UI isn't exposed to headless Playwright.
  return page.evaluate((outcome) => {
    const event = new Event("beforeinstallprompt", { cancelable: true });
    event.prompt = async () => {
      window.calls = (window.calls || 0) + 1;
      window.gesture = navigator.userActivation.isActive;
      if (outcome === "expired") throw new Error("Offer expired");
    };
    event.userChoice = Promise.resolve({ outcome });
    return !window.dispatchEvent(event);
  }, outcome);
}
async function iphone() {
  const p = await visit("ios");
  await button(p, "Crimson").tap();
  await p.waitForTimeout(1000);
  assert.equal(await dialog(p).count(), 0);
  await dialog(p).waitFor();
  await dialog(p).getByText("Open as Web App", { exact: true }).waitFor();
  assert.equal(
    await button(p, "got it").evaluate(
      (el) => getComputedStyle(el).backgroundColor,
    ),
    "rgb(162, 0, 37)",
  );
  await capture(p, "ios-install");
  await button(p, "got it").tap();
  await dialog(p).waitFor({ state: "hidden" });
  const delay = await p.evaluate(
    () => Number(localStorage.getItem("phone.installAfter")) - Date.now(),
  );
  assert.ok(Math.abs(delay - 7 * 86400000) < 5000);
  await p.reload();
  await button(p, "Cyan").tap();
  await p.waitForTimeout(4400);
  assert.equal(await dialog(p).count(), 0);
  await settings(p).tap();
  await dialog(p).waitFor();
  await p.keyboard.press("Escape");
  await dialog(p).waitFor({ state: "hidden" });
  assert.ok(p.url().endsWith("#Settings"));
  await p.evaluate(() => localStorage.setItem("phone.installAfter", "1"));
  await p.reload();
  await button(p, "Magenta").tap();
  await dialog(p).waitFor();
  await p.close();
  console.log(
    "iOS instructions, accent, dismissal, manual reopening and expiry passed",
  );
}
async function android() {
  const p = await visit("android");
  assert.ok(await offer(p, "dismissed"));
  await button(p, "Magenta").tap();
  await dialog(p).waitFor();
  await capture(p, "android-offer");
  await button(p, "not now").tap();
  await settings(p).tap();
  await button(p, "install").tap();
  await dialog(p).waitFor({ state: "hidden" });
  assert.equal(await p.evaluate(() => window.calls), 1);
  assert.ok(await p.evaluate(() => window.gesture));
  await settings(p).tap();
  await dialog(p).getByText("Add to Home screen", { exact: true }).waitFor();
  await capture(p, "android-manual");
  await button(p, "got it").tap();
  assert.ok(await offer(p, "expired"));
  await settings(p).tap();
  await button(p, "install").tap();
  await button(p, "got it").tap();
  assert.ok(await offer(p, "accepted"));
  await settings(p).tap();
  await button(p, "install").tap();
  await settings(p).waitFor({ state: "hidden" });
  assert.equal(await p.evaluate(() => window.calls), 3);
  await p.close();
  console.log(
    "Android one-use native offers, cancellation, fallback, expiration and acceptance passed",
  );
}
async function suppressed(device, standalone = false) {
  const p = await visit(device, standalone);
  if (device === "android" && !standalone) {
    await settings(p).tap();
    await dialog(p).waitFor();
    await p.evaluate(() => window.dispatchEvent(new Event("appinstalled")));
  }
  await settings(p).waitFor({ state: "hidden" });
  assert.equal(await offer(p, "accepted"), false);
  await button(p, "Red").tap();
  await p.waitForTimeout(4400);
  assert.equal(await dialog(p).count(), 0);
  await p.close();
}
try {
  await Promise.all([
    iphone(),
    android(),
    suppressed("desktop"),
    suppressed("ios", true),
    suppressed("android", true),
    suppressed("android"),
  ]);
  assert.deepEqual(errors, []);
  console.log("Desktop, standalone and appinstalled suppression passed");
} finally {
  await browser.close();
}
