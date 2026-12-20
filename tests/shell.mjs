import assert from "node:assert/strict";
import { chromium } from "playwright-core";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  args: [
    "--use-fake-device-for-media-stream",
    "--use-fake-ui-for-media-stream",
  ],
});
const base = new URL("phone/", process.env.TEST_URL || "http://127.0.0.1:3000/")
  .href;
const page = await browser.newPage({
  hasTouch: true,
  viewport: { width: 390, height: 844 },
  reducedMotion: "reduce",
});
page.setDefaultTimeout(4500);
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const button = (name) => page.getByRole("button", { name, exact: true });
const click = async (name) => button(name).click();
const shot = async (name) => {
  if (process.env.CAPTURE_DIR)
    await page.screenshot({
      path: process.env.CAPTURE_DIR + "/" + name + ".png",
    });
};
const pane = (s) => page.locator('[data-metro-pane="' + s + '0"]').waitFor();
const saved = (key) =>
  page.evaluate((k) => JSON.parse(localStorage.getItem("phone." + k)), key);
const geometry = async () => {
  const rects = await page
    .locator(".wp-start [data-cell]")
    .evaluateAll((nodes) =>
      nodes.map((el) => el.getBoundingClientRect().toJSON()),
    );
  for (const [i, a] of rects.entries()) {
    assert.ok(a.width > 0 && a.height > 0 && a.right <= 391);
    for (const b of rects.slice(i + 1))
      assert.ok(
        a.bottom <= b.top + 0.5 ||
          b.bottom <= a.top + 0.5 ||
          a.left >= b.right - 0.5 ||
          b.left >= a.right - 0.5,
      );
  }
};
async function checkTileTools(tile) {
  const tools = page.locator(`[data-cell="${tile}"] [data-tool]`);
  const screen = await page.locator(".screen").boundingBox();
  assert.equal(await tools.count(), 2);
  for (const tool of await tools.all()) {
    const circle = await tool.boundingBox();
    const icon = await tool.locator("svg").boundingBox();
    const label = await tool.getAttribute("aria-label");
    assert.ok(circle.y >= screen.y, label + " should not clip at the top");
    const dx = icon.x - circle.x + (icon.width - circle.width) / 2;
    const dy = icon.y - circle.y + (icon.height - circle.height) / 2;
    assert.ok(Math.hypot(dx, dy) < 0.5, label + " should be centered");
  }
}
async function drag(a, b, hold = 0) {
  const src = await button(a).boundingBox(),
    dest = await button(b).boundingBox();
  await page.mouse.move(src.x + src.width / 2, src.y + src.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(580);
  await page.mouse.move(dest.x + dest.width / 2, dest.y + dest.height / 2, {
    steps: 5,
  });
  await page.waitForTimeout(hold + 65);
  await page.mouse.up();
}
try {
  await page.goto(base);
  await pane("Start");
  await geometry();
  const originalBoard = await saved("start.v1");
  await drag("Phone", "Messaging");
  await click("Back");
  assert.equal((await saved("start.v1")).tiles[0].id, "Messaging");
  await geometry();
  await page.setViewportSize({ width: 280, height: 700 });
  await button("Messaging").press("Space");
  await checkTileTools("Messaging");
  await click("Back");
  // At 320px the edit circles shrink to their minimum diameter.
  await page.setViewportSize({ width: 320, height: 720 });
  await button("Calendar").press("Space");
  await checkTileTools("Calendar");
  await click("Resize Calendar to medium");
  await click("Resize Calendar to wide");
  await checkTileTools("Calendar");
  await page.setViewportSize({ width: 390, height: 844 });
  await click("Back");
  await geometry();
  await page.reload();
  await pane("Start");
  assert.equal(
    (await saved("start.v1")).tiles.find((t) => t.id === "Calendar").size,
    "wide",
  );
  await click("Calendar");
  await button("Choose time").click();
  await page.getByRole("spinbutton", { name: "Minute" }).press("ArrowDown");
  await shot("picker");
  await click("done");
  await page.getByLabel("Event", { exact: true }).fill("Studio session");
  await click("add");
  await click("Start");
  await button("Calendar")
    .getByText(/Studio session/)
    .waitFor();
  await shot("wide");
  await page.keyboard.press("F3");
  await button("Unlock")
    .getByText(/Studio session/)
    .waitFor();
  assert.ok(
    await button("Unlock").evaluate((el) => el.matches(":focus-visible")),
  );
  await shot("lock");
  await page.mouse.move(190, 620);
  await page.mouse.down();
  await page.mouse.move(190, 210, { steps: 6 });
  await page.mouse.up();
  await button("Unlock").waitFor({ state: "hidden" });
  await drag("Phone", "Messaging", 650);
  await click("Folder");
  await shot("folder");
  await page.getByLabel("Folder name").fill("Social");
  await click("Move Phone out of folder");
  await click("Social");
  await geometry();
  console.log("Tile movement, resizing, calendar, lock and folders passed");
  await click("Notifications");
  await shot("center");
  await click("ALL SETTINGS");
  await click("Red");
  await page.getByRole("switch", { name: "Show more Tiles" }).click();
  await click("Background 2");
  await click("show Start");
  await pane("Start");
  await geometry();
  await shot("wall");
  const background = (tile) =>
    tile.evaluate((el) => getComputedStyle(el).backgroundImage);
  assert.match(await background(button("Calendar")), /lake.jpg/);
  assert.match(await background(button("Weather")), /sky-partly-cloudy.webp/);
  await button("Weather").press("Space");
  await click("Unpin Weather");
  await click("all apps");
  for (const app of [
    "Weather",
    "Calculator",
    "Calendar",
    "Music",
    "People",
    "Settings",
    "Camera",
  ]) {
    assert.equal(
      await button(app)
        .locator("i")
        .evaluate((el) => getComputedStyle(el).backgroundColor),
      "rgb(229, 20, 0)",
      app,
    );
  }
  await click("Jump from C");
  await click("w");
  await button("Weather").click({ button: "right" });
  await clickMenu("pin to Start");
  await button("Weather").waitFor();
  async function clickMenu(name) {
    await page.getByRole("menuitem", { name }).click();
  }
  await page.route("https://geocoding-api.open-meteo.com/**", (r) =>
    r.fulfill({
      json: {
        results: [{ name: "London", latitude: 51.51, longitude: -0.13 }],
      },
    }),
  );
  await page.route("https://api.open-meteo.com/**", (r) =>
    r.fulfill({
      json: {
        current: { temperature_2m: 17, weather_code: 3 },
        daily: {
          time: ["2026-12-10", "2026-12-11"],
          temperature_2m_max: [17, 19],
        },
      },
    }),
  );
  await click("Weather");
  await page.getByLabel("City").fill("London");
  await click("find");
  await page.getByRole("heading", { name: "London" }).waitFor();
  await click("Start");
  await pane("Start");
  await button("Weather").getByText("London").waitFor();
  assert.match(await background(button("Weather")), /sky-cloudy.webp/);
  await click("Social");
  await click("Messaging");
  await page.locator(".row").first().click();
  await page.getByLabel("Message", { exact: true }).fill("unsent");
  await click("Start");
  await click("Weather");
  await pane("Weather");
  await page.keyboard.press("F2");
  await shot("tasks");
  await click("Resume Messaging");
  assert.equal(
    await page.getByLabel("Message", { exact: true }).inputValue(),
    "unsent",
  );
  await click("Back");
  await pane("Messaging");
  await click("Start");
  console.log(
    "App list, pinning, weather fixtures, task switch and draft passed",
  );
  await click("Camera");
  await click("open camera");
  await click("capture");
  await button("Photo 4").waitFor();
  await page.reload();
  await click("Photo 4");
  await click("delete photo");
  await pane("Photos");
  assert.equal(await button("Photo 4").count(), 0);
  await click("Start");
  // Mark the cached document to distinguish an update from an offline launch.
  await page.evaluate(async () => {
    const { scope } = await navigator.serviceWorker.ready;
    const key = (await caches.keys()).find((k) =>
      k.startsWith("metro-phone:" + scope + ":"),
    );
    const cache = await caches.open(key);
    const url = new URL("index.html", scope);
    const doc = await cache.match(url);
    const html = (await doc.text()).replace(
      "<head>",
      '<head><meta name="cached-copy">',
    );
    await cache.put(
      url,
      new Response(html, { headers: { "Content-Type": "text/html" } }),
    );
  });
  await page.reload();
  await pane("Start");
  assert.equal(await page.locator("meta[name=cached-copy]").count(), 0);
  await page.context().setOffline(true);
  await page.reload();
  await button("Weather").getByText("London").waitFor();
  assert.equal(await page.locator("meta[name=cached-copy]").count(), 1);
  await page.goto(base + "index.html?update=1");
  await button("Weather").getByText("London").waitFor();
  await click("Settings");
  await pane("Settings");
  await click("remove background");
  await click("show Start");
  await pane("Start");
  await button("Weather").press("Space");
  await button("Weather").press("Shift+ArrowUp");
  const preview = page.locator('[data-preview="Weather"]');
  await preview.waitFor();
  const folderSky = await background(preview);
  assert.match(folderSky, /sky-cloudy.webp/);
  await preview.evaluate(async (el) => {
    const img = new Image();
    img.src = getComputedStyle(el).backgroundImage.match(/url\("([^"]+)"\)/)[1];
    await img.decode();
  });
  await preview.click();
  assert.equal(await background(button("Weather")), folderSky);
  await page.context().setOffline(false);
  // Reset only the appearance. Preserve the user's appointments and forecast.
  const customBoard = await saved("start.v1");
  const appointments = await saved("appointments");
  assert.notDeepEqual(customBoard, originalBoard);
  await click("Notifications");
  await click("ALL SETTINGS");
  await page.getByRole("switch", { name: "Light background" }).click();
  await click("Background 2");
  await click("Lock photo 3");
  await click("reset demo");
  const dialog = page.getByRole("alertdialog", { name: "Reset demo?" });
  await dialog.waitFor();
  await shot("reset");
  assert.ok(
    await button("cancel").evaluate((el) => el === document.activeElement),
  );
  await page.keyboard.press("Tab");
  assert.ok(
    await button("reset").evaluate((el) => el === document.activeElement),
  );
  await page.keyboard.press("Shift+Tab");
  assert.ok(
    await button("cancel").evaluate((el) => el === document.activeElement),
  );
  await click("cancel");
  await dialog.waitFor({ state: "hidden" });
  assert.deepEqual(await saved("start.v1"), customBoard);
  assert.equal(await saved("wall"), 1);
  assert.equal(await saved("lockPhoto"), 2);
  await click("reset demo");
  await click("Back");
  await button("reset demo").waitFor();
  assert.equal(await saved("light"), true);
  await click("reset demo");
  await click("reset");
  await pane("Start");
  await page.reload();
  await pane("Start");
  assert.deepEqual(await saved("start.v1"), originalBoard);
  assert.equal(await saved("wall"), -1);
  assert.equal(await saved("lockPhoto"), 0);
  assert.equal(await saved("columns"), false);
  assert.equal(await saved("light"), false);
  assert.equal(
    await page.evaluate(() => localStorage.getItem("phone.theme")),
    "Cyan",
  );
  assert.deepEqual(await saved("appointments"), appointments);
  await button("Weather").getByText("London").waitFor();
  console.log(
    "Reset cancellation, Back, persistent defaults and retained data passed",
  );
  console.log(
    "Camera stream, durable photo storage, deletion and offline launch passed",
  );
  await page.addInitScript(() => {
    const match = window.matchMedia.bind(window);
    window.matchMedia = (query) =>
      match(query === "(display-mode: standalone)" ? "all" : query);
  });
  await page.goto(base);
  const unlock = button("Unlock");
  await unlock.waitFor();
  const outline = () =>
    unlock.evaluate((el) => getComputedStyle(el).outlineStyle);
  assert.equal(await outline(), "none");
  await page.keyboard.press("Tab");
  assert.equal(await outline(), "solid");
  await page.keyboard.press("Enter");
  await unlock.waitFor({ state: "hidden" });
  assert.deepEqual(errors, []);
  console.log("Standalone launch and keyboard unlock passed");
} catch (e) {
  console.error(
    errors,
    (await page.locator(".device").ariaSnapshot()).slice(0, 1200),
  );
  await shot("failed");
  throw e;
} finally {
  await browser.close();
}
