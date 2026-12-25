import * as THREE from "three";

// The paper itself. One small tileable map holds the relief of cut card: a fine tooth, long
// pressed fibres and a slow cockle. Red and green are the slope, blue the roughness.

const S = 512;
const rng = (a) => () => {
  a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const at = (x, y) => (y & (S - 1)) * S + (x & (S - 1));

const tileNoise = (cells, seed) => {
  const r = rng(seed);
  const g = Float32Array.from({ length: cells * cells }, r);
  const out = new Float32Array(S * S);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const u = (x / S) * cells;
      const v = (y / S) * cells;
      const i = u | 0;
      const j = v | 0;
      let a = u - i;
      let b = v - j;
      a = a * a * (3 - 2 * a);
      b = b * b * (3 - 2 * b);
      const q = (m, n) => g[(n % cells) * cells + (m % cells)];
      out[y * S + x] = (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b;
    }
  }
  return out;
};

// thousands of little curved fibres pressed on top of each other
const fibres = (h, n, seed, len, width, lift) => {
  const r = rng(seed);
  const W = Math.ceil(width);
  for (let k = 0; k < n; k++) {
    let x = r() * S;
    let y = r() * S;
    let a = r() * 6.283;
    let c = (r() - 0.5) * 0.16;
    const base = 0.35 + r() * 0.65;
    const L = len * (0.5 + r());
    for (let i = 0; i < L; i++) {
      x += Math.cos(a);
      y += Math.sin(a);
      a += c;
      if (r() < 0.03) c = (r() - 0.5) * 0.16;
      const z = base * Math.sin((Math.PI * i) / L) * lift;
      for (let q = -W; q <= W; q++) {
        for (let p = -W; p <= W; p++) {
          const d = Math.hypot(p, q) / width;
          if (d >= 1) continue;
          const o = at(Math.round(x + p), Math.round(y + q));
          h[o] = Math.max(h[o], z * Math.sqrt(1 - d * d));
        }
      }
    }
  }
};

export const makePaper = () => {
  const a = tileNoise(5, 1);
  const b = tileNoise(40, 2);
  const c = tileNoise(150, 3);
  const h = new Float32Array(S * S);
  for (let i = 0; i < h.length; i++) h[i] = b[i] * 0.22 + c[i] * 0.3;
  fibres(h, 2600, 4, 44, 1.5, 0.85);
  for (let i = 0; i < h.length; i++) h[i] += a[i] * 0.5;
  let lo = Infinity;
  let hi = -Infinity;
  for (const v of h) {
    lo = Math.min(lo, v);
    hi = Math.max(hi, v);
  }
  const d = new Uint8Array(S * S * 4);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const o = y * S + x;
      const k = 3.2 / (hi - lo);
      const gx = (h[at(x - 1, y)] - h[at(x + 1, y)]) * k;
      const gy = (h[at(x, y - 1)] - h[at(x, y + 1)]) * k;
      const l = Math.hypot(gx, gy, 1);
      const n = (h[o] - lo) / (hi - lo);
      d.set([(gx / l) * 127 + 128, (gy / l) * 127 + 128, (0.98 - n * 0.14) * 255, n * 255], o * 4);
    }
  }
  const t = new THREE.DataTexture(d, S, S, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
};

const VERT = "varying vec3 vRest, vRestN, vAx, vAy;";
const FRAG = `varying vec3 vRest, vRestN, vAx, vAy; uniform sampler2D tPaper; uniform float uRelief, uStill;
vec4 tri(vec3 p, vec3 n, out vec3 dn) {
  vec3 w = pow(abs(n), vec3(4.)); w /= w.x + w.y + w.z;
  vec4 a = texture2D(tPaper, p.zy), b = texture2D(tPaper, p.xz), c = texture2D(tPaper, p.xy);
  vec2 x = a.xy * 2. - 1., y = b.xy * 2. - 1., z = c.xy * 2. - 1.;
  dn = vec3(0., x.y, x.x) * w.x + vec3(y.x, 0., y.y) * w.y + vec3(z.xy, 0.) * w.z;
  return a * w.x + b * w.y + c * w.z;
}`;

export const uRelief = { value: 1 };
// the paper moments and the plane: 0 while they move, 1 once they stand still
export const uStill = { value: 1 };

// Turn one of the room's flat, unlit baked materials into matte card that answers to the lamps.
// `live` cards (true, or "show" for pieces that move and then rest)
// move on their own; they write 0 to alpha so the averaging knows to keep up.
export const toPaper = (src, paper, live) => {
  const m = new THREE.MeshStandardMaterial({
    map: src.map,
    color: src.color,
    side: src.side,
    transparent: src.transparent,
    alphaTest: src.alphaTest,
    depthWrite: src.depthWrite,
    roughness: 0.95,
    metalness: 0,
  });
  if (m.transparent) {
    m.blending = THREE.CustomBlending;
    m.blendSrcAlpha = THREE.ZeroFactor;
    m.blendDstAlpha = THREE.OneFactor;
  }
  const { grain = 1, glow = 0 } = src.userData;
  m.defines = { ...m.defines, LIVE: live === "show" ? "uStill" : live ? "0." : "1.", GRAIN: grain.toFixed(2) };
  if (glow) {
    m.emissive.copy(m.color);
    m.emissiveIntensity = 0;
    m.userData.glow = glow;
  }
  m.onBeforeCompile = (sh) => {
    sh.uniforms.tPaper = { value: paper };
    sh.uniforms.uRelief = uRelief;
    sh.uniforms.uStill = uStill;
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", `#include <common>\n${VERT}`)
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        vRest = position; vRestN = normal;
        vAx = normalize(normalMatrix * vec3(1, 0, 0)); vAy = normalize(normalMatrix * vec3(0, 1, 0));`,
      );
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", `#include <common>\n${FRAG}`)
      .replace(
        "#include <normal_fragment_begin>",
        `#include <normal_fragment_begin>
        vec3 dn, dn2; vec3 rn = normalize(vRestN);
        vec4 grain = tri(vRest * .95 * GRAIN, rn, dn);
        // a slow cockle: card is never quite flat
        dn2 = vec3(sin(vRest.y * 1.9 + vRest.z * 1.1), sin(vRest.x * 1.6 + vRest.z * 1.3 + 1.7), sin(vRest.y * 1.5 + vRest.x * 1.2 + 4.1));
        dn = dn * .26 + dn2 * .045;
        normal = normalize(normal + uRelief * (vAx * dn.x + vAy * dn.y + cross(vAx, vAy) * dn.z));
        roughnessFactor *= grain.b; diffuseColor.rgb *= .95 + .1 * grain.a;`,
      )
      .replace("#include <dithering_fragment>", `gl_FragColor.rgb = min(gl_FragColor.rgb, vec3(1.6)); // pure white already; brighter only makes edges jagged
${m.transparent ? "" : "gl_FragColor.a = LIVE;"}`);
  };
  m.customProgramCacheKey = () => `paper${live || 0}${m.transparent ? 1 : 0}${grain}`;
  return m;
};
