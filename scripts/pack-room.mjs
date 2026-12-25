// Pack the paper room for the web.
//
//   npm run room      models-src/*.glb  ->  public/room/*.txt
//
// Each quarter of the room becomes one small text file: base64 of a gzip stream the browser
// unpacks by itself (DecompressionStream), so there is no decoder to download and every host can
// serve it. Positions are 16-bit inside each piece's own box (under half a millimetre at room
// scale), normals 8-bit, texture coordinates 16-bit. room-cuts.json lists the triangles to keep
// for pieces that had old lettering or emblems on them; everything else is packed whole.
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import draco3d from "draco3dgltf";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

const PARTS = { people: "Moving_Characters", winter: "Scene_1_Winter", spring: "Scene_2_Spring", summer: "Scene_3_Summer", fall: "Scene_4_Fall" };
const cuts = JSON.parse(readFileSync(new URL("./room-cuts.json", import.meta.url)));
const clean = (n) => n.replace(/\s/g, "_").replace(/[[\].:/]/g, "");
const zig = (v) => (v << 1) ^ (v >> 31);

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "draco3d.decoder": await draco3d.createDecoderModule() });
mkdirSync("public/room", { recursive: true });

for (const [part, file] of Object.entries(PARTS)) {
  const doc = await io.read(`models-src/${file}-transformed.glb`);
  const head = [];
  const body = [];
  let tris = 0;
  // one stream per column: small steps between neighbours, low bytes then high bytes, squeeze well
  const put = (ints, wide) => {
    const lo = Buffer.alloc(ints.length);
    const hi = Buffer.alloc(wide ? ints.length : 0);
    let last = 0;
    ints.forEach((v, i) => {
      const z = zig(((v - last) << (wide ? 16 : 24)) >> (wide ? 16 : 24));
      last = v;
      lo[i] = z & 255;
      if (wide) hi[i] = (z >> 8) & 255;
    });
    body.push(lo, hi);
  };
  for (const node of doc.getRoot().listNodes()) {
    const mesh = node.getMesh();
    if (!mesh) continue;
    const prim = mesh.listPrimitives()[0];
    const [P, N, U] = ["POSITION", "NORMAL", "TEXCOORD_0"].map((k) => prim.getAttribute(k));
    let index = [...prim.getIndices().getArray()];
    if (cuts[node.getName()]) index = cuts[node.getName()].flatMap(([a, n]) => index.slice(a * 3, (a + n) * 3));
    // keep only the corners still in use, in the order they are drawn, and join exact twins
    const seen = new Map();
    const old = [];
    index = index.map((i) => {
      const k = [...P.getElement(i, []), ...N.getElement(i, []).map((v) => Math.round(v * 127)), ...U.getElement(i, []).map((v) => Math.round(v * 65535))].join();
      if (!seen.has(k)) {
        seen.set(k, old.length);
        old.push(i);
      }
      return seen.get(k);
    });
    if (old.length > 65535) throw new Error(`${node.getName()}: too many corners for a 16-bit index`);
    const min = [Infinity, Infinity, Infinity];
    const max = [-Infinity, -Infinity, -Infinity];
    const pts = old.map((i) => P.getElement(i, []));
    for (const p of pts) p.forEach((v, a) => ((min[a] = Math.min(min[a], v)), (max[a] = Math.max(max[a], v))));
    const size = max.map((v, a) => v - min[a] || 1);
    for (let a = 0; a < 3; a++) put(pts.map((p) => Math.round(((p[a] - min[a]) / size[a]) * 65535)), true);
    for (let a = 0; a < 3; a++) put(old.map((i) => Math.round(N.getElement(i, [])[a] * 127)), false);
    for (let a = 0; a < 2; a++) put(old.map((i) => Math.round(Math.min(1, Math.max(0, U.getElement(i, [])[a])) * 65535)), true);
    put(index, true);
    head.push({ name: clean(node.getName()), v: old.length, i: index.length, min, size, position: node.getTranslation(), quaternion: node.getRotation(), scale: node.getScale() });
    tris += index.length / 3;
  }
  const json = Buffer.from(JSON.stringify(head));
  const len = Buffer.alloc(4);
  len.writeUInt32LE(json.length);
  const text = gzipSync(Buffer.concat([len, json, ...body]), { level: 9 }).toString("base64");
  writeFileSync(`public/room/${part}.txt`, text);
  console.log(`  ${part.padEnd(7)} ${head.length} pieces, ${tris} triangles, ${(text.length / 1024).toFixed(0)} KB`);
}
