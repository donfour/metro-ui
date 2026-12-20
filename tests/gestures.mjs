import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
});
const page = await browser.newPage({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  isMobile: true,
});
const base = new URL("phone/", process.env.TEST_URL || "http://127.0.0.1:3000/")
  .href;
page.setDefaultTimeout(4000);
const cdp = await page.context().newCDPSession(page);
const btn = (name) => page.getByRole("button", { name, exact: true });
const settled = () => page.locator(".screen > [aria-busy=false]").waitFor();
const touch = async (type, x, y) =>
  cdp.send("Input.dispatchTouchEvent", {
    timestamp: Date.now() / 1000,
    type: "touch" + type,
    touchPoints: type === "End" ? [] : [{ x, y }],
  });
const sleep = (n) => page.waitForTimeout(n);
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
try {
  await page.goto(base);
  await btn("Phone").waitFor();
  const status = btn("Notifications").locator("svg, time");
  assert.equal(await status.count(), 4);
  assert.equal(await status.filter({ visible: true }).count(), 0);
  const startGap = async () => {
    const tray = await btn("Notifications").boundingBox();
    const tile = await page
      .locator(".wp-start [data-cell]")
      .first()
      .boundingBox();
    return ((tile.y - tray.y) * 480) / tray.width;
  };
  assert.ok(Math.abs((await startGap()) - 22) < 0.5);
  const portraits = () =>
    page
      .locator(".wp-tile.People .mosaic img")
      .evaluateAll((images) =>
        images
          .filter((img) => !img.closest('[aria-hidden="true"]'))
          .map((img) => img.src),
      );
  const initial = await portraits();
  assert.equal(new Set(initial).size, 6);
  const covered = await page.locator(".wp-tile.Photos").evaluate((tile) => {
    const bounds = tile.getBoundingClientRect();
    const images = Array.from(tile.querySelectorAll("img"));
    return (
      images.length > 0 &&
      images.every((img) => {
        const box = img.getBoundingClientRect();
        return ["left", "right", "top", "bottom"].every(
          (edge) => Math.abs(box[edge] - bounds[edge]) < 0.5,
        );
      })
    );
  });
  assert.ok(covered, "Photos should fill the tile edge to edge");
  await touch("Start", 95, 105);
  await sleep(590);
  await btn("Resize Phone to wide").waitFor();
  assert.ok(Math.abs((await startGap()) - 22) < 0.5);
  assert.ok(
    await btn("Unpin Phone").evaluate((button) => {
      const rect = button.getBoundingClientRect();
      return button.contains(
        document.elementFromPoint(rect.x + rect.width / 2, rect.y + 2),
      );
    }),
  );
  await touch("Move", 159, 102);
  await touch("Move", 298, 120);
  await sleep(90);
  await touch("End");
  await sleep(450);
  assert.ok(page.url().endsWith("phone/"));
  assert.equal(
    await page.locator("[data-cell]").first().getAttribute("data-cell"),
    "Messaging",
  );
  await btn("Back").tap();
  await sleep(125);
  const center = page.locator('[aria-label="Action center"]');
  const panelBottom = () =>
    center.evaluate((el) => el.getBoundingClientRect().bottom);
  const rest = () =>
    center.evaluate(async (el) => {
      await Promise.all(
        el.getAnimations().map((animation) => animation.finished),
      );
    });
  const height = await center.evaluate(
    (el) => el.getBoundingClientRect().height,
  );
  // A short drag should retract, even if the browser also dispatches a click.
  await touch("Start", 135, 15);
  await touch("Move", 135, 45);
  assert.ok(Math.abs((await panelBottom()) - 30) < 1);
  await touch("End");
  await rest();
  assert.ok(Math.abs(await panelBottom()) < 1);
  await touch("Start", 135, 15);
  await touch("Move", 140, 180);
  assert.ok(Math.abs((await panelBottom()) - 165) < 1);
  await touch("End");
  await btn("CLEAR ALL").waitFor();
  const opening = await panelBottom();
  assert.ok(opening >= 164 && opening < height);
  await rest();
  assert.ok(Math.abs((await panelBottom()) - height) < 1);
  const handle = await btn("Close notifications").boundingBox();
  const y = Math.round(handle.y + handle.height / 2);
  await touch("Start", 195, y);
  await touch("Move", 195, y - 180);
  assert.ok(Math.abs((await panelBottom()) - (height - 180)) < 1);
  await touch("End");
  const closing = await panelBottom();
  assert.ok(closing > 0 && closing <= height - 179);
  await rest();
  assert.ok(Math.abs(await panelBottom()) < 1);
  await btn("Notifications").tap();
  await btn("CLEAR ALL").waitFor();
  await btn("Back").tap();
  await sleep(125);
  await page.getByRole("dialog").waitFor({ state: "hidden" });
  await btn("Music").tap();
  await page.waitForURL("**/#Music");
  await settled();
  await btn("play").waitFor();
  await touch("Start", 319, 380);
  await touch("Move", 245, 380);
  await touch("Move", 98, 380);
  await touch("End");
  await page.getByRole("heading", { name: "collection" }).waitFor();
  await sleep(600);
  await touch("Start", 65, 815);
  await sleep(650);
  await touch("End");
  await btn("Resume Start").waitFor();
  await btn("Close Music").tap();
  await btn("Resume Start").tap();
  await settled();
  await btn("Messaging").waitFor();
  const img = page.locator(".wp-tile.Photos [aria-hidden=false] img");
  const src = await img.getAttribute("src");
  await page.waitForFunction(
    (old) =>
      document
        .querySelector(".wp-tile.Photos [aria-hidden=false] img")
        ?.getAttribute("src") !== old,
    src,
    { timeout: 10000 },
  );
  const rotated = await portraits();
  assert.equal(new Set(rotated).size, 6);
  assert.ok(rotated.some((src) => !initial.includes(src)));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await sleep(80);
  assert.equal(
    await page
      .locator(".wp-start")
      .evaluate((el) => el.getAnimations({ subtree: true }).length),
    0,
  );
  await page.setViewportSize({ width: 600, height: 844 });
  assert.equal(await status.filter({ visible: true }).count(), 4);
  assert.ok(Math.abs((await startGap()) - 44) < 0.5);
  await btn("Notifications").click();
  await btn("CLEAR ALL").waitFor();
  assert.equal(await center.evaluate((el) => el.getAnimations().length), 0);
  await btn("Close notifications").click();
  await page.getByRole("dialog").waitFor({ state: "hidden" });
  assert.equal(await center.evaluate((el) => el.getAnimations().length), 0);
  assert.deepEqual(errors, []);
  console.log(
    "Touch editing, tray gesture, panorama, held Back, close, tile cycle and reduced motion passed",
  );
} catch (e) {
  console.log(
    errors,
    (await page.locator(".device").ariaSnapshot()).slice(0, 850),
  );
  throw e;
} finally {
  await browser.close();
}
