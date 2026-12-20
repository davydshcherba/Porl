import { build } from "esbuild";
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile, copyFile } from "node:fs/promises";
import { basename } from "node:path";
import registry from "./registry.json" with { type: "json" };

const dir = "node_modules/.cache/porl-ui";
await mkdir(dir + "/ui", { recursive: true });
await mkdir(dir + "/lib", { recursive: true });
for (const [url, digest] of Object.entries(registry)) {
  const cache = dir + "/" + basename(url);
  const bytes = await readFile(cache).catch(async () => {
    const response = await fetch(url);
    if (!response.ok) throw Error(url + " " + response.status);
    return Buffer.from(await response.arrayBuffer());
  });
  // ! Review registry changes before running new third-party code.
  if (createHash("sha256").update(bytes).digest("hex") !== digest)
    throw Error("Unexpected registry change at " + url);
  await writeFile(cache, bytes);
  const item = JSON.parse(bytes);
  for (const file of item.files) {
    const path =
      item.name === "arc-motion-tokens"
        ? file.path.replace("registry/", "")
        : "ui/" + basename(file.path);
    await writeFile(dir + "/" + path, file.content);
  }
}
await copyFile("index.html", dir + "/index.html");
await copyFile("fixture.jsx", dir + "/fixture.jsx");
await build({
  entryPoints: [dir + "/fixture.jsx"],
  bundle: true,
  jsx: "automatic",
  outfile: dir + "/test.js",
});
