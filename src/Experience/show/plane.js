import * as THREE from "three";
import { card } from "./cut";

// Merin's letter: one sheet of airmail paper that really folds. The creases are the four of a
// classic dart, then the keel and the wings. `fold(0)` is a flat sheet, `fold(1)` is a plane.
// Nose is +Z, up is +Y.

const W = 0.5;
const L = 0.7;
const KEEL = 0.12;
const T8 = Math.tan(Math.PI / 8);

const SAMPLE = ["Come on in", "and follow me"]; // the same words as the letter in index.html
const airmail = () => {
  const cv = document.createElement("canvas");
  cv.width = 720;
  cv.height = 1008;
  const g = cv.getContext("2d");
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  let note = null;
  const draw = () => {
    g.fillStyle = "#fbf5e6";
    g.fillRect(0, 0, 720, 1008);
    g.save();
    g.beginPath();
    g.rect(0, 0, 720, 1008);
    g.rect(38, 38, 644, 932);
    g.clip("evenodd");
    for (let i = -1100; i < 1800; i += 108) {
      for (const [c, o] of [["#cf4335", 0], ["#33508f", 54]]) {
        g.fillStyle = c;
        g.beginPath();
        g.moveTo(i + o, 0);
        g.lineTo(i + o + 32, 0);
        g.lineTo(i + o + 32 + 1008, 1008);
        g.lineTo(i + o + 1008, 1008);
        g.fill();
      }
    }
    g.restore();
    g.fillStyle = "#2b2624";
    g.textAlign = "center";
    if (note) {
      // the visitor's own words, set as large as they fit
      let px = 92;
      let rows;
      do {
        px -= 6;
        g.font = `${px}px "Amara", sans-serif`;
        rows = [];
        for (const para of note.split("\n")) {
          let row = "";
          for (const w of para.split(" ")) {
            if (row && g.measureText(`${row} ${w}`).width > 540) {
              rows.push(row);
              row = w;
            } else row = row ? `${row} ${w}` : w;
          }
          rows.push(row);
        }
      } while (px > 26 && (rows.length * px * 1.4 > 780 || rows.some((r) => g.measureText(r).width > 560)));
      rows.forEach((r, i) => g.fillText(r, 360, 504 + (i - (rows.length - 1) / 2) * px * 1.4 + px * 0.3, 580));
    } else {
      g.font = '104px "Amara"';
      g.fillText(SAMPLE[0], 360, 470);
      g.font = '58px "Amara"';
      g.fillText(SAMPLE[1], 360, 580);
    }
    t.needsUpdate = true;
  };
  draw();
  document.fonts.load('40px "Amara"').then(draw);
  const write = (text) => {
    note = text;
    draw();
  };
  return { t, write };
};

const mirror = ([x, y], [px, py], [dx, dy]) => {
  const k = 2 * ((x - px) * dx + (y - py) * dy);
  return [2 * px - x + k * dx, 2 * py - y + k * dy];
};
// split a panel along a line, keeping the flat and folded corners in step
const split = (p, side) => {
  const parts = [[], []];
  const n = p.cur.length;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const a = side(p.cur[i]);
    const b = side(p.cur[j]);
    parts[a > 1e-7 ? 1 : 0].push([p.flat[i], p.cur[i]]);
    if (a > 1e-7 !== b > 1e-7) {
      const t = a / (a - b);
      const mix = (u, v) => [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t];
      const q = [mix(p.flat[i], p.flat[j]), mix(p.cur[i], p.cur[j])];
      parts[0].push(q);
      parts[1].push(q);
    }
  }
  return parts.map((q) => (q.length > 2 ? { ...p, flat: q.map((v) => v[0]), cur: q.map((v) => v[1]), moves: [...p.moves] } : null));
};

const step = (t, a, b) => {
  const k = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

export const makePlane = () => {
  const panels = [];
  for (const s of [1, -1]) {
    const pts = [[0, L], [s * W, L], [s * W, -L], [0, -L]];
    let set = [{ s, flat: pts, cur: pts, moves: [] }];
    const lines = [
      { d: [s * Math.SQRT1_2, -Math.SQRT1_2], side: ([x, y]) => s * x - (L - y) },
      { d: [s * Math.sin(Math.PI / 8), -Math.cos(Math.PI / 8)], side: ([x, y]) => s * x - (L - y) * T8 },
    ];
    lines.forEach((ln, k) => {
      set = set.flatMap((p) => {
        const [stay, go] = split(p, ln.side);
        if (go) {
          go.cur = go.cur.map((v) => mirror(v, [0, L], ln.d));
          go.moves[k] = true;
        }
        return [stay, go].filter(Boolean);
      });
    });
    set = set.flatMap((p) => {
      const [body, wing] = split(p, ([x]) => s * x - KEEL);
      if (wing) wing.wing = true;
      return [body, wing].filter(Boolean);
    });
    set.forEach((p) => (p.axes = lines.map((ln) => new THREE.Vector3(ln.d[0], ln.d[1], 0))));
    panels.push(...set);
  }

  const count = panels.reduce((a, p) => a + (p.flat.length - 2) * 3, 0);
  const pos = new Float32Array(count * 3);
  const uv = new Float32Array(count * 2);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));

  const v = new THREE.Vector3();
  const nose = new THREE.Vector3(0, L, 0);
  let last = -1;
  const fold = (t) => {
    if (Math.abs(t - last) < 1e-4) return;
    last = t;
    let o = 0;
    for (const p of panels) {
      const layer = p.moves.filter(Boolean).length;
      const q = p.flat.map(([x, y]) => {
        v.set(x, y, 0);
        [step(t, 0, 0.3), step(t, 0.3, 0.6)].forEach((k, i) => {
          if (p.moves[i] && k > 0) v.sub(nose).applyAxisAngle(p.axes[i], -p.s * k * 3.11).add(nose);
        });
        v.z = Math.abs(v.z) + layer * 0.002;
        const wing = step(t, 0.74, 1) * 1.5;
        const keel = step(t, 0.6, 0.84) * 1.36;
        if (p.wing) {
          const dx = p.s * v.x - KEEL;
          const z = v.z;
          v.x = p.s * (KEEL + dx * Math.cos(wing) - z * Math.sin(wing));
          v.z = dx * Math.sin(wing) + z * Math.cos(wing);
        }
        const x0 = p.s * v.x;
        const z0 = v.z;
        v.x = p.s * (x0 * Math.cos(keel) + z0 * Math.sin(keel));
        v.z = -x0 * Math.sin(keel) + z0 * Math.cos(keel);
        return [-v.x, v.z, v.y, x / (2 * W) + 0.5, y / (2 * L) + 0.5];
      });
      for (let i = 1; i < q.length - 1; i++) {
        for (const c of [q[0], q[i], q[i + 1]]) {
          pos.set(c.slice(0, 3), o * 3);
          uv.set(c.slice(3), o * 2);
          o++;
        }
      }
    }
    geo.attributes.position.needsUpdate = true;
    geo.attributes.uv.needsUpdate = true;
    geo.computeVertexNormals();
  };
  fold(0);
  const sheet = airmail();
  const mesh = new THREE.Mesh(geo, card("#ffffff", { map: sheet.t, side: THREE.DoubleSide }));
  mesh.frustumCulled = false;
  mesh.userData.noShade = true; // one sheet, two sides: it would shade itself
  return { mesh, fold, write: sheet.write };
};
