// Build the copy of the site that a Claude artifact hosts.
//
//   npm run build:artifact      ->  dist-artifact/
//
// It is the ordinary build. An artifact only serves web files its review can read, so this then
// checks every file and prints anything that would be refused.
import { build } from "vite";
import { readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";

const OUT = "dist-artifact";
await build({ logLevel: "warn", build: { outDir: OUT, emptyOutDir: true } });
for (const f of ["favicon.ico", "site.webmanifest", "web-app-manifest-192x192.png", "web-app-manifest-512x512.png"]) rmSync(join(OUT, "media", f), { force: true });

const ALLOWED = /\.(html|js|css|json|txt|webp|png|jpe?g|gif|woff2?|mp4|webm|mp3|wav)$/i;
const BAD_DATA = /data:(image\/(?!webp|png|jpe?g|gif)[\w.+-]+|audio\/(?!mpeg|mp3|wav)[\w.+-]+|video\/(?!mp4|webm)[\w.+-]+|application\/octet-stream)/;
let problems = 0;
let total = 0;
let count = 0;
const walk = (dir) => {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) {
      walk(p);
      continue;
    }
    count++;
    total += statSync(p).size;
    const bad = !ALLOWED.test(f) ? "a file type the artifact can't serve" : /\.(js|css|html|json)$/.test(f) && readFileSync(p, "utf8").match(BAD_DATA)?.[0];
    if (bad) {
      problems++;
      console.log(`  ✗ ${p}: ${bad}`);
    }
  }
};
walk(OUT);
console.log(problems ? `\n${problems} problem(s) found.` : `✓ ${OUT}/ is ready: ${count} files, ${(total / 1e6).toFixed(1)} MB`);
if (problems) process.exit(1);
