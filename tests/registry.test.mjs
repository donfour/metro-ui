import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { registrySchema, registryItemSchema } from "shadcn/schema";
const json = async (path) => JSON.parse(await readFile(path, "utf8"));
const catalog = await json("src/catalog.json");
const pkg = await json("package.json");
const core = "@ui-sdk/core@" + pkg.dependencies["@ui-sdk/core"];
const react = "@ui-sdk/react@" + pkg.dependencies["@ui-sdk/react"];
const controls = {
  button: "button",
  checkbox: "checkbox",
  dialog: "dialog",
  "list-picker": "select",
  pivot: "tabs",
  "radio-group": "radio",
  slider: "slider",
  switch: "switch",
};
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
    const control = controls[c.name];
    if (control)
      assert.ok(source.includes('"@ui-sdk/react/' + control + '"'), c.name);
    assert.deepEqual(
      item.dependencies.filter((d) => d.startsWith("@ui-sdk/")).sort(),
      control ? [core, react] : c.name === "live-tile-grid" ? [core] : [],
      c.name,
    );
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
  assert.deepEqual(all.dependencies.toSorted(), [
    core,
    react,
    "class-variance-authority",
    "lucide-react",
  ]);
  assert.equal(all.cssVars.light.radius, "0px");

  for (const file of all.files) {
    for (const [, name] of file.content.matchAll(/from\s+["']([^"']+)["']/g)) {
      if (name === "react-dom" || name === "react" || name === "@/lib/utils")
        continue;
      const dependency = Object.keys(pkg.dependencies).find(
        (pkgName) => name === pkgName || name.startsWith(pkgName + "/"),
      );
      assert.ok(
        dependency &&
          all.dependencies.some(
            (d) =>
              d === dependency ||
              d === dependency + "@" + pkg.dependencies[dependency],
          ),
        name,
      );
    }
  }
});
