// Build a copy of the site that a Claude artifact can host and share publicly.
//
//   npm run build:artifact      ->  dist-artifact/
//
// A Claude artifact serves only web files it can review: no .glb, no .wasm, no
// embedded binary data URIs, and images only as JPEG, PNG, GIF or WebP. So this:
//   1. builds the site with every model pointed at ./models/<name>.json
//   2. converts the five .glb models into .json + .b64.txt (scripts/models-to-text.mjs)
//   3. drops files the page doesn't need there (Draco/Basis decoders, .glb, .ktx2, .ico, manifest)
//   4. checks every file and prints anything the share review would refuse
// Then publish dist-artifact/ as the artifact's files (Claude can do this for you).
import { build } from "vite";
import { existsSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { modelsToText } from "./models-to-text.mjs";

const OUT = "dist-artifact";
const MODELS = ["Moving_Characters", "Scene_1_Winter", "Scene_2_Spring", "Scene_3_Summer", "Scene_4_Fall"]
  .map((m) => `${m}-transformed`);
const URLS = "src/content/modelUrls.json";

console.log("1/4  Building the site for the artifact");
writeFileSync(URLS, JSON.stringify(Object.fromEntries(MODELS.map((m) => [`${m}.glb`, `./models/${m}.json`])), null, 2));
try {
  await build({ logLevel: "warn", build: { outDir: OUT, emptyOutDir: true } });
} finally {
  writeFileSync(URLS, "{}\n"); // keep the repo pointing at public/models/*.glb
}

console.log("2/4  Converting models to text");
await modelsToText(join(OUT, "models"), MODELS.map((m) => `public/models/${m}.glb`));

console.log("3/4  Removing files the artifact can't serve");
for (const p of ["draco", "basis", "vite.svg", "media/favicon.ico", "media/favicon.svg", "media/site.webmanifest",
  "media/web-app-manifest-192x192.png", "media/web-app-manifest-512x512.png"])
  rmSync(join(OUT, p), { recursive: true, force: true });
for (const f of readdirSync(join(OUT, "models"))) if (f.endsWith(".glb")) rmSync(join(OUT, "models", f));
// The page loads the .webp textures; the .ktx2 copies are unused there.
for (const d of ["images", "textures"])
  for (const f of readdirSync(join(OUT, d))) if (f.endsWith(".ktx2")) rmSync(join(OUT, d, f));
const indexPath = join(OUT, "index.html");
writeFileSync(indexPath, readFileSync(indexPath, "utf8")
  .split("\n")
  .filter((l) => !/vite\.svg|favicon\.(ico|svg)|site\.webmanifest/.test(l))
  .join("\n"));

console.log("4/4  Checking every file");
const ALLOWED = /\.(html|js|css|json|txt|webp|png|jpe?g|gif|woff2?|mp4|webm|mp3|wav|svg)$/i;
const BAD_DATA = /data:(image\/(?!webp|png|jpe?g|gif)[\w.+-]+|audio\/(?!mpeg|mp3|wav)[\w.+-]+|video\/(?!mp4|webm)[\w.+-]+|application\/octet-stream)/;
let problems = 0, total = 0;
const walk = (dir) => readdirSync(dir).forEach((f) => {
  const p = join(dir, f);
  if (statSync(p).isDirectory()) return walk(p);
  total += statSync(p).size;
  if (!ALLOWED.test(f)) { problems++; console.log(`  ✗ ${p}: file type the artifact can't serve`); }
  if (/\.(js|css|html|json)$/.test(f)) {
    const m = readFileSync(p, "utf8").match(BAD_DATA);
    if (m) { problems++; console.log(`  ✗ ${p}: embeds ${m[0]}`); }
  }
});
walk(OUT);
console.log(problems ? `\n${problems} problem(s) found.` : `\n✓ ${OUT}/ is ready (${(total / 1e6).toFixed(1)} MB).`);
if (problems) process.exit(1);
