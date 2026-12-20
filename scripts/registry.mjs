import { mkdir, readFile, writeFile } from "node:fs/promises";
import { registrySchema, registryItemSchema } from "shadcn/schema";
import catalog from "../src/catalog.json" with { type: "json" };
import pkg from "../package.json" with { type: "json" };

// UI SDK React shares the Core peer used by the tile grid. Pin the beta
// pair for standalone installs as well as the full registry.
function registryDependencies(packages) {
  const deps = new Set(packages);
  if (deps.has("@ui-sdk/react")) deps.add("@ui-sdk/core");
  return [...deps].map((name) =>
    name.startsWith("@ui-sdk/") ? name + "@" + pkg.dependencies[name] : name,
  );
}

const out = "public/r";
await mkdir(out, { recursive: true });
const homepage =
  process.env.REGISTRY_URL || "https://donfour.github.io/metro-ui/";
const ui = await Promise.all(
  catalog.map(async (entry) => {
    const path = "src/components/ui/" + entry.name + ".tsx";
    const content = await readFile(path, "utf8");
    const dependencies = registryDependencies(
      [...content.matchAll(/from\s+["']([^"']+)["']/g)]
        .map((match) => match[1])
        .map((name) =>
          name
            .split("/")
            .slice(0, name.startsWith("@") ? 2 : 1)
            .join("/"),
        )
        .filter(
          (name) =>
            !name.startsWith("@/") && !["react", "react-dom"].includes(name),
        ),
    );
    return {
      ...entry,
      type: "registry:ui",
      dependencies,
      files: [{ path, type: "registry:ui", content }],
    };
  }),
);
const theme = {
  name: "metro-theme",
  type: "registry:theme",
  title: "Metro theme",
  cssVars: {
    theme: { "font-sans": '"Segoe UI", "Segoe WP", Arial, sans-serif' },
    light: {
      background: "#ffffff",
      foreground: "#000000",
      radius: "0px",
      "metro-accent": "#1ba1e2",
      "metro-on-accent": "#000000",
    },
    dark: { background: "#000000", foreground: "#ffffff" },
  },
};
const all = {
  name: "metro",
  title: "Metro UI",
  type: "registry:block",
  description: "All Metro controls and the Metro theme",
  cssVars: theme.cssVars,
  files: ui.flatMap((item) => item.files),
  dependencies: [...new Set(ui.flatMap((item) => item.dependencies))],
};
const items = [theme, ...ui, all];
const serialize = (value) => JSON.stringify(value, null, 2) + "\n";
for (const item of items) {
  const data = registryItemSchema.parse(item);
  await writeFile(
    out + "/" + item.name + ".json",
    serialize({
      $schema: "https://ui.shadcn.com/schema/registry-item.json",
      ...data,
    }),
  );
}
const index = registrySchema.parse({
  name: "metro-ui",
  homepage,
  items: items.map(({ files, ...rest }) => ({
    ...rest,
    files: files?.map(({ content, ...file }) => file),
  })),
});
const json = serialize({
  $schema: "https://ui.shadcn.com/schema/registry.json",
  ...index,
});
await writeFile(out + "/registry.json", json);
await writeFile("registry.json", json);
console.log("Built " + items.length + " shadcn registry items");
