import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { registrySchema, registryItemSchema } from "shadcn/schema";
const json = async (path) => JSON.parse(await readFile(path, "utf8"));
const catalog = await json("src/catalog.json");
test("each catalog entry installs the displayed component", async () => {
  const registry = registrySchema.parse(await json("public/r/registry.json"));
  assert.deepEqual(
    registry.items.map((i) => i.name),
    ["metro-theme", ...catalog.map((c) => c.name), "metro"],
  );
  for (const c of catalog) {
    const item = registryItemSchema.parse(
      await json("public/r/" + c.name + ".json"),
    );
    const source = await readFile(
      "src/components/ui/" + c.name + ".tsx",
      "utf8",
    );
    assert.equal(item.files[0].content, source);
    assert.ok(
      (await readFile("src/examples/" + c.name + ".tsx", "utf8")).includes(
        "@/components/ui/" + c.name,
      ),
    );
  }
});
test("the full registry contains the theme and every required package", async () => {
  const all = registryItemSchema.parse(await json("public/r/metro.json"));
  assert.equal(all.files.length, catalog.length);
  assert.equal(all.cssVars.light.radius, "0px");
  const pkg = await json("package.json");
  for (const file of all.files) {
    for (const [, name] of file.content.matchAll(/from\s+["']([^"']+)["']/g)) {
      if (name === "react" || name === "@/lib/utils") continue;
      assert.ok(
        pkg.dependencies[name] && all.dependencies.includes(name),
        name,
      );
    }
  }
});
