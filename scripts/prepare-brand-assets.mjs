import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const assets = [
  ["assets/brand/deeppay-icon.png.base64", "assets/brand/deeppay-icon.png"],
  ["assets/brand/deeppay-adaptive-foreground.png.base64", "assets/brand/deeppay-adaptive-foreground.png"],
];
for (const [source, destination] of assets) {
  const encoded = (await readFile(resolve(root, source), "utf8")).trim();
  await mkdir(dirname(resolve(root, destination)), { recursive: true });
  await writeFile(resolve(root, destination), Buffer.from(encoded, "base64"));
}
