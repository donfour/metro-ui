import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import type { Plugin } from "vite";

// Resolve hashed assets at build time. Relative URLs work at both / and /metro-ui/.
export function phonePwa(): Plugin {
  return {
    name: "metro-phone-offline",
    apply: "build",
    enforce: "post",
    generateBundle(_, bundle) {
      const hash = createHash("sha256");
      const paths = [
        "logo.svg",
        "waves.jpg",
        "lake.jpg",
        "peaks.jpg",
        ...["phone", "phone-assets"].flatMap((dir) =>
          readdirSync("public/" + dir).map((f) => dir + "/" + f),
        ),
      ];
      for (const file of paths) hash.update(readFileSync("public/" + file));
      for (const [name, asset] of Object.entries(bundle)) {
        if (
          name === "phone/index.html" ||
          (name.startsWith("assets/") && !name.startsWith("assets/main-"))
        ) {
          paths.push(name);
          hash.update(asset.type === "chunk" ? asset.code : asset.source);
        }
      }
      const files = paths.map((p) => "../" + p);
      const source =
        "const revision=" +
        JSON.stringify(hash.digest("hex").slice(0, 16)) +
        ", files=" +
        JSON.stringify(files) +
        ";\n" +
        readFileSync("scripts/phone-worker.js", "utf8");
      this.emitFile({ type: "asset", fileName: "phone/sw.js", source });
    },
  };
}
