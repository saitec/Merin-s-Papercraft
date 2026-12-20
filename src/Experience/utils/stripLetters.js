import * as THREE from "three";

// The original scene spells some labels with 3D letters: little meshes coloured from dark swatches
// in a baked texture. To retitle them, the new words are printed into the textures and these
// letter triangles are dropped: every triangle that samples only dark, opaque swatch pixels,
// optionally only inside the given boxes (in the parent group's space).

const pixelCache = new WeakMap();

const pixelsOf = (image, R = 1024) => {
  if (pixelCache.has(image)) return pixelCache.get(image);
  const cv = document.createElement("canvas");
  cv.width = cv.height = R;
  const ctx = cv.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(image, 0, 0, R, R);
  const px = { data: ctx.getImageData(0, 0, R, R).data, R };
  pixelCache.set(image, px);
  return px;
};

const isDark = (r, g, b, a) => a > 128 && (r + g + b) / 3 < 100;
// plain light paper (a label strip): bright and nearly grey
export const isPaper = (r, g, b, a) =>
  a > 128 && (r + g + b) / 3 > 175 && Math.max(r, g, b) - Math.min(r, g, b) < 28;

export const stripDarkLetters = (node, material, boxes = null, test = isDark) => {
  const g = node.geometry.clone();
  const image = material?.map?.image;
  if (!image) return g;
  const { data, R } = pixelsOf(image);
  const dark = (u, v) => {
    const x = Math.min(R - 1, Math.max(0, Math.floor(u * R)));
    const y = Math.min(R - 1, Math.max(0, Math.floor(v * R)));
    const o = (y * R + x) * 4;
    return test(data[o], data[o + 1], data[o + 2], data[o + 3]);
  };
  const uv = g.attributes.uv;
  const pos = g.attributes.position;
  const index = g.index ? Array.from(g.index.array) : [...Array(uv.count).keys()];
  const p = new THREE.Vector3();
  const inBoxes = (i) => {
    if (!boxes) return true;
    p.fromBufferAttribute(pos, i).add(node.position);
    return boxes.some((b) => b.containsPoint(p));
  };
  const keep = [];
  let dropped = 0;
  for (let t = 0; t < index.length; t += 3) {
    const tri = [index[t], index[t + 1], index[t + 2]];
    const cu = (uv.getX(tri[0]) + uv.getX(tri[1]) + uv.getX(tri[2])) / 3;
    const cv = (uv.getY(tri[0]) + uv.getY(tri[1]) + uv.getY(tri[2])) / 3;
    if (tri.every((q) => dark(uv.getX(q), uv.getY(q))) && dark(cu, cv) && tri.every(inBoxes)) {
      dropped++;
      continue;
    }
    keep.push(...tri);
  }
  g.setIndex(keep);
  if (import.meta.env.DEV) console.log("[letters]", node.name, "dropped", dropped, "of", index.length / 3);
  return g;
};

// 3D box around the part of a photo mesh whose UVs are at or right of uMin (its printed label).
export const labelBox = (node, uMin, size = 4096, pad = 0.12) => {
  const g = node.geometry;
  const uv = g.attributes.uv;
  const pos = g.attributes.position;
  const b = new THREE.Box3();
  const v = new THREE.Vector3();
  for (let i = 0; i < uv.count; i++) {
    if (uv.getX(i) * size >= uMin) b.expandByPoint(v.fromBufferAttribute(pos, i).add(node.position));
  }
  return b.expandByScalar(pad);
};
