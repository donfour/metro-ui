import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import catalog from "../src/catalog.json" with { type: "json" };
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
});
try {
  const page = await browser.newPage({ hasTouch: true });
  page.setDefaultTimeout(4000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const url = process.env.TEST_URL || "http://127.0.0.1:3000/";
  const role = (name) => page.getByRole(name).first();
  const button = (name) =>
    page.getByRole("button", { name, exact: true }).first();
  const open = async (name) => {
    await page.goto(url + "#" + name);
    await page.waitForFunction(
      (n) => document.querySelector("h1")?.innerText === n,
      name.replaceAll("-", " "),
    );
  };
  await open("overview");
  assert.equal(
    await page
      .getByRole("link", { name: "Try the phone demo" })
      .getAttribute("href"),
    new URL("phone/", url).pathname,
  );
  await page.waitForFunction(
    () => document.querySelector(".start img")?.naturalWidth > 0,
  );
  await role("switch").click();
  assert.equal(await role("switch").getAttribute("aria-checked"), "false");
  const thumb = role("slider");
  const pos = await thumb.boundingBox();
  const track = await thumb.locator("../..").boundingBox();
  assert.ok(pos.x >= track.x && pos.x < track.x + track.width);
  await thumb.press("ArrowRight");
  assert.equal(await thumb.getAttribute("aria-valuenow"), "66");
  await button("Customize Photos tile").click();
  await button("waves").click();
  await button("done").click();
  assert.equal(
    await page.locator(".start img").getAttribute("src"),
    new URL("waves.jpg", url).pathname,
  );
  await button("Accent color").click();
  await button("Magenta").click();
  await button("Light mode").click();
  await page.reload();
  await button("Dark mode").waitFor();
  assert.ok((await button("Accent color").textContent()).includes("Magenta"));
  await page.keyboard.press("Control+k");
  await page.getByPlaceholder("Find a component...").fill("dialog");
  await page.keyboard.press("Enter");
  await button("open dialog").click();
  await page.keyboard.press("Escape");
  await role("dialog").waitFor({ state: "hidden" });
  await open("list-picker");
  await role("combobox").click();
  await page.getByRole("option", { name: "large" }).click();
  assert.equal(await role("combobox").innerText(), "large");
  await page.setViewportSize({ width: 375, height: 812 });
  await button("Open navigation").click();
  await page.getByRole("link", { name: "Pivot", exact: true }).click();
  await role("tab").press("ArrowRight");
  await page.getByRole("tab", { name: "recent", selected: true }).waitFor();
  const cdp = await page.context().newCDPSession(page);
  await role("tabpanel").evaluate((el) =>
    Promise.all(el.getAnimations().map((a) => a.finished)),
  );
  const panel = await role("tabpanel").boundingBox();
  for (const [type, dx] of [
    ["touchStart", 10],
    ["touchMove", 80],
    ["touchEnd", 0],
  ]) {
    await cdp.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: dx ? [{ x: panel.x + dx, y: panel.y + 6 }] : [],
    });
  }
  await page.getByRole("tab", { name: "all", selected: true }).waitFor();
  for (const name of [
    "overview",
    "components",
    "theming",
    "installation",
    ...catalog.map((c) => c.name),
  ]) {
    await open(name);
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      name + " overflows",
    );
  }
  await open("installation");
  const bundle = new URL("r/metro.json", url);
  assert.ok((await page.locator(".docs").innerText()).includes(bundle.href));
  const manifest = await page.request.get(bundle.href);
  assert.equal((await manifest.json()).files.length, catalog.length);
  assert.deepEqual(errors, []);
  console.log(
    "Desktop, mobile, theme persistence, keyboard and touch tests passed",
  );
} finally {
  await browser.close();
}
