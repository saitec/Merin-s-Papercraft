import * as THREE from "three";
import FONT from "./amara.json";
import { card, cut, group, slab, spring } from "../show/cut";

// The words, cut out of the same paper as everything else. Big lines are real letters with a
// thickness that stand up one after another when the lamp reaches them; job cards are printed.
// Both are drawn from content/walls.js, so they stay sharp at any size.

const CREAM = "#fff3dc";
const GOLD = "#f7ab14"; // the warm lamp lifts it to the yellow of the buttons
const INK = "#2a1c14";
const EM = 1000 / FONT.cap; // letter height -> em

const glyphs = new Map();
const glyph = (ch) => {
  if (glyphs.has(ch)) return glyphs.get(ch);
  const { d } = FONT.glyphs[ch] || FONT.glyphs[" "] || { d: [] };
  const path = new THREE.ShapePath();
  for (let i = 0; i < d.length; ) {
    const op = d[i++];
    const p = (n) => Array.from({ length: n }, () => d[i++] / 1000);
    if (op === "M") path.moveTo(...p(2));
    else if (op === "L") path.lineTo(...p(2));
    else if (op === "Q") path.quadraticCurveTo(...p(4));
    else path.bezierCurveTo(...p(6));
  }
  const g = new THREE.ExtrudeGeometry(path.toShapes(), { depth: 0.085, bevelEnabled: false, curveSegments: 4 });
  glyphs.set(ch, g);
  return g;
};
const advance = (text) => {
  let x = 0;
  return [...text].map((ch, i) => {
    const at = x;
    x += ((FONT.glyphs[ch]?.w ?? 240) + (FONT.kern[ch + text[i + 1]] || 0)) / 1000;
    return { ch, at, end: x };
  });
};

const REACH = 0.24; // how far along the wall a hit is felt, in card widths
const letters = ({ x, y, center, w, size, pitch, wait = 0, lines }, bend) => {
  const rows = lines.map((l) => (Array.isArray(l) ? l : [l]));
  const widest = Math.max(...rows.map(([t]) => advance(t).at(-1).end));
  const em = Math.min(size * EM, w / widest);
  const step = pitch || (em / EM) * 1.32;
  y ??= ((rows.length - 1) * step + em / EM) / 2;
  const inks = new Map();
  let order = 0;
  rows.forEach(([text, ink], r) => {
    const key = ink === "gold" ? GOLD : CREAM;
    if (!inks.has(key)) inks.set(key, { pos: [], nor: [], runs: [] });
    const to = inks.get(key);
    const base = y - em / EM - r * step;
    const left = center ? (-advance(text).at(-1).end * em) / 2 : x;
    for (const { ch, at } of advance(text)) {
      if (ch === " ") continue;
      const g = glyph(ch);
      const lx = left + at * em;
      const lz = 0.012 + lx * lx * bend;
      const p = g.attributes.position;
      const n = g.attributes.normal;
      const start = to.pos.length / 3;
      for (let i = 0; i < p.count; i++) {
        to.pos.push(p.getX(i) * em, p.getY(i) * em, p.getZ(i) * em);
        to.nor.push(n.getX(i), n.getY(i), n.getZ(i));
      }
      to.runs.push({ start, count: p.count, x: lx, y: base, z: lz, wait: wait + 0.15 + order++ * 0.022, tilt: ((order * 7) % 5) * 0.02 - 0.04 });
    }
  });
  const parts = [...inks].map(([color, { pos, nor, runs }]) => {
    const geo = new THREE.BufferGeometry();
    const P = Float32Array.from(pos);
    const N = Float32Array.from(nor);
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(P.length), 3));
    geo.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(N.length), 3));
    const mesh = new THREE.Mesh(geo, card(color, { glow: color === GOLD ? 0.2 : 0.3 }));
    mesh.frustumCulled = false;
    return { mesh, geo, P, N, runs };
  });
  const last = wait + 0.15 + order * 0.022 + 1.1;
  // each letter hinges up on its own baseline; `up` folds them all back down when you leave.
  // knock: a plane hit the words at x, y some seconds ago. Letters go over like dominoes, then get up.
  const pose = (t, up, knock) => {
    for (const { geo, P, N, runs } of parts) {
      const p = geo.attributes.position.array;
      const n = geo.attributes.normal.array;
      for (const r of runs) {
        let k = (t >= last ? 1 : spring(t - r.wait)) * up;
        if (knock) {
          const far = Math.hypot(r.x + em * 0.3 - knock.x, (r.y + (em / EM) * 0.5 - knock.y) * 1.6);
          const u = knock.t - far * 1.1;
          if (far < REACH && u > 0) k *= u < 0.13 ? 1 - (u / 0.13) * 0.94 : 0.06 + 0.94 * spring(u - 0.45);
        }
        const a = (1 - k) * (Math.PI / 2);
        const [c, s] = [Math.cos(a), Math.sin(a)];
        const tw = r.tilt * (1 - Math.min(1, k)) * 6;
        for (let i = r.start * 3; i < (r.start + r.count) * 3; i += 3) {
          const px = P[i] + P[i + 1] * tw;
          const hide = k < 0.02 ? 0 : 1;
          p[i] = r.x + px * hide;
          p[i + 1] = r.y + (P[i + 1] * c - P[i + 2] * s) * hide;
          p[i + 2] = r.z + (P[i + 1] * s + P[i + 2] * c) * hide;
          n[i] = N[i];
          n[i + 1] = N[i + 1] * c - N[i + 2] * s;
          n[i + 2] = N[i + 1] * s + N[i + 2] * c;
        }
      }
      if (t >= last) geo.computeBoundingSphere();
      geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = true;
    }
  };
  return { objs: parts.map((q) => q.mesh), last, pose };
};

const FACE = { head: '400 {}px "Amara"', body: '800 {}px "Nunito"' };
const measure = document.createElement("canvas").getContext("2d");
// one printed line; it writes itself from left to right
const print = (text, size, face, ink, { x, y, z, bend = 0, right = false, max = 9, wait = 0, glow = 0 }) => {
  const px = 88;
  const font = FACE[face].replace("{}", px);
  const cv = document.createElement("canvas");
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const m = card(ink, { glow }).clone();
  m.map = tex;
  m.transparent = true;
  m.depthWrite = false;
  m.userData = { glow, grain: 4 };
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, bend ? 24 : 1).translate(0.5, 0, 0), m);
  mesh.renderOrder = 40;
  const line = { mesh, wait, w: 0, h: 0 };
  const draw = () => {
    measure.font = font;
    const wide = Math.ceil(measure.measureText(text).width) + 12;
    cv.width = wide;
    cv.height = Math.round(px * 1.4);
    const g = cv.getContext("2d");
    g.font = font;
    g.fillStyle = "#fff";
    g.textBaseline = "alphabetic";
    g.fillText(text, 6, px * 1.02);
    // size is the height of a capital letter
    const k = Math.min(size / (px * 0.7), max / wide);
    line.w = wide * k;
    line.h = cv.height * k;
    mesh.position.set(right ? x - line.w : x, y, z);
    line.show?.();
    tex.dispose();
    tex.needsUpdate = true;
  };
  line.draw = draw;
  draw();
  document.fonts.load(font).then(draw);
  line.pose = (k) => {
    line.show = () => {
      mesh.visible = k > 0.01;
      mesh.scale.set(Math.max(0.0001, line.w * k), line.h, 1);
      tex.repeat.x = k;
      // the wall is round, so a long line follows it
      const p = mesh.geometry.attributes.position;
      if (bend) for (let i = 0; i < p.count; i++) p.setZ(i, bend * (mesh.position.x + p.getX(i) * mesh.scale.x) ** 2);
      p.needsUpdate = !!bend;
    };
    line.show();
  };
  return line;
};

// a marker stroke, multiplied over the line the story is about
const strokeTex = () => {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 64;
  const g = c.getContext("2d");
  g.fillStyle = "#fff";
  g.fillRect(0, 0, 512, 64);
  g.fillStyle = "rgb(255, 214, 74)";
  g.beginPath();
  g.moveTo(8, 14);
  for (let x = 8; x <= 504; x += 24) g.lineTo(x, 8 + Math.sin(x * 0.05) * 3);
  g.quadraticCurveTo(512, 32, 502, 57);
  for (let x = 502; x >= 8; x -= 24) g.lineTo(x, 56 + Math.sin(x * 0.07 + 1) * 3);
  g.quadraticCurveTo(0, 32, 8, 14);
  g.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};
const stroke = () => {
  const m = new THREE.MeshBasicMaterial({
    map: strokeTex(), depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
    blendSrc: THREE.DstColorFactor, blendDst: THREE.ZeroFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
  });
  m.userData.unlit = true;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0.5, 0, 0), m);
  mesh.renderOrder = 39;
  return mesh;
};

// everything written at one stop (or on one card that several stops share)
export const makeWall = (spec, bend) => {
  const g = group();
  let L = null;
  const lines = [];
  let marker = null;
  if (spec.sign) {
    const [sw, sh, color] = spec.sign;
    g.add(cut(slab(sw, sh, 0.02), color, -0.02, 0.028));
  }
  if (spec.letters) {
    L = letters(spec.letters, bend);
    g.add(...L.objs);
  }
  if (spec.print) {
    const { x, y, size, text, max } = spec.print;
    lines.push(print(text, size, "body", CREAM, { x, y, z: 0.008, bend, max, wait: (L?.last || 0.6) - 0.7, glow: 0.4 }));
  }
  if (spec.card) {
    const { title, when, lines: rows } = spec.card;
    lines.push(print(title, 0.058, "head", INK, { x: -0.455, y: 0.125, z: 0.004, max: 0.5, wait: 0.3 }));
    lines.push(print(when, 0.027, "body", INK, { x: 0.455, y: 0.128, z: 0.004, right: true, wait: 0.5 }));
    rows.forEach((r, i) => lines.push(print(r, 0.0335, "body", INK, { x: -0.455, y: 0.032 - i * 0.063, z: 0.004, max: 0.91, wait: 0.55 + i * 0.16 })));
    marker = stroke();
    g.add(marker);
  }
  if (lines.length) g.add(...lines.map((l) => l.mesh));
  const last = Math.max(L?.last || 0, ...lines.map((l) => l.wait + 0.5));
  let was = "";
  const mk = { k: 0, row: -1 };
  let t = 0;
  let knock = null;
  if (L) {
    // hit the words with a plane (show/Show.jsx) and they tumble
    g.userData.poke = (at) => {
      const p = g.worldToLocal(at.clone());
      knock = { x: p.x, y: p.y, t: 0 };
    };
  }
  return {
    g,
    // let its clock run (or jump to the end)
    tick(dt, whole) {
      t = whole ? last : t + dt;
    },
    rising: () => t > 0 && t < last,
    begun: () => t > 0 || !!spec.sign,
    // t seconds since the lamp arrived, up = 1 standing .. 0 folded, row = the highlighted line
    run(up, row, dt) {
      if (marker) {
        const on = row >= 0 && t > last - 0.2 && up === 1;
        if (mk.row !== row) Object.assign(mk, { row, k: 0 });
        mk.k = on ? Math.min(1, mk.k + dt * 3.4) : 0;
        const l = lines[2 + Math.max(0, row)];
        marker.visible = mk.k > 0.01;
        marker.position.set(l.mesh.position.x - 0.012, l.mesh.position.y - 0.004, 0.003);
        marker.scale.set((l.w + 0.024) * (1 - (1 - mk.k) ** 3), 0.058, 1);
      }
      if (knock && (knock.t += dt) > 2.2) knock = null;
      const now = `${knock ? knock.t : ""}${t <= 0 ? "flat" : t >= last ? "rest" : t.toFixed(3)}/${up.toFixed(3)}`;
      if (now !== was) {
        was = now;
        L?.pose(t, up, knock);
        lines.forEach((l) => l.pose(Math.min(1, Math.max(0, (t - l.wait) / 0.35)) * up));
      }
      return !!knock || (t > 0 && t < last) || (up > 0 && up < 1) || (mk.k > 0 && mk.k < 1);
    },
  };
};
