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
      catalog.find((c) => c.name === name)?.title.toLowerCase() ??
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
  const handle = thumb.locator("..");
  const pos = await handle.boundingBox();
  const track = await handle.locator("..").boundingBox();
  assert.ok(Math.abs(pos.x + pos.width / 2 - track.x - track.width * 0.65) < 1);
  assert.equal(await thumb.getAttribute("aria-label"), "Volume");
  await thumb.press("ArrowRight");
  assert.equal(await thumb.inputValue(), "66");
  await page.getByText("66%", { exact: true }).first().waitFor();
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
  const trigger = button("open dialog");
  await trigger.click();
  await page.getByRole("dialog", { name: "reset settings?" }).waitFor();
  await page.keyboard.press("Escape");
  await role("dialog").waitFor({ state: "hidden" });
  await page.waitForFunction(
    () => document.activeElement?.textContent === "open dialog",
  );
  await trigger.click();
  await button("reset").click();
  await role("dialog").waitFor({ state: "hidden" });
  await page.getByText("50%", { exact: true }).waitFor();
  await open("button");
  await button("save").press("Enter");
  await button("saved").waitFor();
  await open("checkbox");
  const checkbox = page.getByRole("checkbox", { name: "Remember me" });
  assert.ok(await checkbox.isChecked());
  await checkbox.press("Space");
  assert.ok(!(await checkbox.isChecked()));
  await page.getByText("Remember me", { exact: true }).click();
  assert.ok(await checkbox.isChecked());
  await open("radio-group");
  const silent = page.getByRole("radio", { name: "silent" });
  assert.ok(await silent.isChecked());
  await silent.press("ArrowDown");
  await page.getByRole("radio", { name: "vibrate", checked: true }).waitFor();
  assert.ok(!(await silent.isChecked()));
  await open("list-picker");
  await role("combobox").click();
  await page.getByRole("option", { name: "large" }).click();
  assert.equal(await role("combobox").innerText(), "large");
  await role("combobox").press("Enter");
  await page.getByRole("listbox").waitFor();
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("Enter");
  await page.getByRole("listbox").waitFor({ state: "hidden" });
  assert.equal(await role("combobox").innerText(), "normal");
  await page.setViewportSize({ width: 375, height: 812 });
  await button("Open navigation").click();
  await page.getByRole("link", { name: "Pivot", exact: true }).click();
  await role("tab").press("ArrowRight");
  await page.getByRole("tab", { name: "recent", selected: true }).waitFor();
  const cdp = await page.context().newCDPSession(page);
  assert.equal(
    await page.locator('[role="tab"][data-active]').innerText(),
    "recent",
  );
  await role("tabpanel").evaluate((el) => {
    const animations = el.getAnimations();
    if (!animations.some((a) => a.effect.getTiming().duration === 300)) {
      throw new Error("The incoming Pivot panel should slide into view");
    }
    return Promise.all(animations.map((a) => a.finished));
  });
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
