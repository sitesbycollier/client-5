import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const dist = resolve(root, "dist");
const html = readFileSync(resolve(dist, "index.html"), "utf8");
const services = JSON.parse(
  readFileSync(resolve(root, "src/content/services.json"), "utf8"),
);
const routes = [
  "residential",
  "commercial",
  "packages",
  "contact",
  "book-a-shoot",
  "services",
  "photography",
  "video",
  "aerials",
  "matterport",
  "media-marketing",
  ...services.items
    .filter((item) => item.published)
    .map((item) => `services/${item.slug}`),
];
for (const route of routes) {
  const directory = resolve(dist, route);
  mkdirSync(directory, { recursive: true });
  writeFileSync(resolve(directory, "index.html"), html);
}
writeFileSync(resolve(dist, "404.html"), html);
writeFileSync(resolve(dist, ".nojekyll"), "");
console.log(`Prepared direct links for ${routes.length} pages.`);
