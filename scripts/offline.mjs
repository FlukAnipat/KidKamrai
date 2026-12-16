import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { installWorker } from "./worker.js";

// Keep the worker version tied to the exact HTML and hashed asset bundle.
const hash = createHash("sha256").update(installWorker.toString());
const output = process.argv[2] ?? "dist";
const files = (await readdir(output, { recursive: true }))
  .map((f) => f.replaceAll("\\", "/"))
  .filter((f) =>
    /index\.html$|^_astro\/.*\.(css|js)$|^_astro\/(inter-latin|noto-sans-thai-thai)-wght-.*woff2$|^(logo\.svg|shop\.webp|icon-\d+\.png|manifest\.webmanifest)$/.test(
      f,
    ),
  )
  .sort();
for (const file of files)
  hash.update(file).update(await readFile(`${output}/${file}`));
const urls = files.map((f) => "/" + f.replace(/index\.html$/, ""));
await writeFile(
  `${output}/sw.js`,
  `(${installWorker.toString()})("kidkamrai-${hash.digest("hex").slice(0, 16)}", ${JSON.stringify(urls)});`,
);
