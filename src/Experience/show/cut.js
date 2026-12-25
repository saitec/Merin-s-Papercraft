import * as THREE from "three";

// Scissors. Everything in the paper moments is a flat shape with a real thickness.
export const C = { cream: "#f3e8d2", red: "#d4493a", navy: "#33437f", gold: "#e8b43a", green: "#6f9d66", pink: "#ea9d9a", ink: "#2b2624", teal: "#4f9a9a", orange: "#e4813a", silver: "#cfd2d2", sky: "#8fb3d9", brown: "#8a5a3c" };

const mats = new Map();
export const card = (color, { glow = 0, map = null, side = THREE.FrontSide } = {}) => {
  const key = map ? map.uuid : `${color}${glow}${side}`;
  if (!mats.has(key)) {
    const m = new THREE.MeshBasicMaterial({ color, map, side, alphaTest: 0 });
    m.userData = { glow, grain: 4 };
    mats.set(key, m);
  }
  return mats.get(key);
};

export const poly = (pts) => new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
export const disc = (r, x = 0, y = 0) => new THREE.Shape().absarc(x, y, r, 0, Math.PI * 2);
export const slab = (w, h, r = 0.006, x = 0, y = 0) => {
  const s = new THREE.Shape();
  const l = x - w / 2, b = y - h / 2, R = l + w, T = b + h;
  s.moveTo(l + r, b).lineTo(R - r, b).quadraticCurveTo(R, b, R, b + r).lineTo(R, T - r).quadraticCurveTo(R, T, R - r, T).lineTo(l + r, T).quadraticCurveTo(l, T, l, T - r).lineTo(l, b + r).quadraticCurveTo(l, b, l + r, b);
  return s;
};
export const star = (r, n = 5, k = 0.45) =>
  poly(Array.from({ length: n * 2 }, (_, i) => {
    const a = (i / (n * 2)) * Math.PI * 2 + Math.PI / 2;
    const q = i % 2 ? r * k : r;
    return [Math.cos(a) * q, Math.sin(a) * q];
  }));
// a smooth closed outline through a few points
export const blob = (pts, t = 0.5) => {
  const curve = new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0)), true, "catmullrom", t);
  return new THREE.Shape(curve.getPoints(pts.length * 8).map((p) => new THREE.Vector2(p.x, p.y)));
};

export const cut = (shape, color, z = 0, depth = 0.008, opts) => {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 18 });
  g.translate(0, 0, z);
  return new THREE.Mesh(g, card(color, opts));
};
export const group = (...kids) => {
  const g = new THREE.Group();
  if (kids.length) g.add(...kids);
  return g;
};
export const at = (o, x, y, z = 0) => {
  o.position.set(x, y, z);
  return o;
};

// a printed label
export const label = (text, w, h, { bg = C.cream, ink = C.ink, size = 0.62 } = {}) => {
  const cv = document.createElement("canvas");
  cv.height = 160;
  cv.width = Math.round((160 * w) / h);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  const draw = () => {
    const g = cv.getContext("2d");
    g.fillStyle = bg;
    g.fillRect(0, 0, cv.width, cv.height);
    g.fillStyle = ink;
    let px = 160 * size;
    g.font = `${px}px "Amara"`;
    px *= Math.min(1, (cv.width * 0.86) / g.measureText(text).width);
    g.font = `${px}px "Amara"`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(text, cv.width / 2, 84);
    t.needsUpdate = true;
  };
  draw();
  document.fonts.load('40px "Amara"').then(draw);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), card("#ffffff", { map: t }));
  face.position.z = 0.0085;
  return group(cut(slab(w, h, 0.004), bg, 0), face);
};

// paper springs: up fast, one overshoot, still within a second
export const spring = (t) => (t <= 0 ? 0 : 1 - Math.exp(-6.5 * t) * Math.cos(13 * t));
export const ease = (t) => {
  t = Math.min(1, Math.max(0, t));
  return t * t * (3 - 2 * t);
};
// make an entrance: up huge in the middle of the card, hold, then hop aside to where it lives.
// from and to are [x, y, scale]
export const entrance = (o, t, from, to, hold = 1.1, z = 0.06) => {
  // it shows itself off, but never so big that you can't read what is behind it
  from = [from[0], from[1], to[2] + (from[2] - to[2]) * 0.5];
  hold *= 0.6;
  const k = ease((t - hold) / 0.65);
  const up = t < hold ? spring(t * 1.3) : 1;
  o.visible = up > 0.02;
  const mix = (i) => from[i] + (to[i] - from[i]) * k;
  o.position.set(mix(0), mix(1) + Math.sin(k * Math.PI) * 0.09, z + (1 - k) * 0.05);
  o.scale.setScalar(Math.max(0.001, mix(2) * (0.6 + 0.4 * up)));
  o.rotation.x = (1 - up) * 1.2;
  return k;
};
// stand a piece up on its bottom edge
export const hinge = (o, k) => {
  o.visible = k > 0.02;
  o.rotation.x = (1 - k) * (Math.PI / 2);
};
