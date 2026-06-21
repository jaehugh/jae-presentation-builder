import { mkdir, copyFile, rm } from "node:fs/promises";
import { build } from "esbuild";

await rm("dist", { recursive: true, force: true });
await mkdir("dist", { recursive: true });
await copyFile("public/index.html", "dist/index.html");
await build({
  entryPoints: ["src/client.js"],
  outfile: "dist/app.js",
  bundle: true,
  minify: true,
  format: "iife",
  platform: "browser",
  target: ["es2022"],
  legalComments: "linked",
  sourcemap: false
});
