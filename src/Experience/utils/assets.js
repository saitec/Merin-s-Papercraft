import * as THREE from "three";
import { useEffect, useMemo } from "react";
import { useLoader } from "@react-three/fiber";
import { useRoomStore } from "../../store/useRoomStore";

// How the room gets onto the screen. Geometry comes from public/room/*.txt (made by
// scripts/pack-room.mjs), pictures from public/textures. A dropped connection is tried again
// three times before anyone hears about it.

const nap = (ms) => new Promise((r) => setTimeout(r, ms));
const get = async (url) => {
  let why;
  for (const wait of [0, 500, 1500, 4000]) {
    if (wait) await nap(wait);
    try {
      const res = await fetch(url);
      if (res.ok) return res;
      why = new Error(`${url}: ${res.status}`);
      if (res.status === 404) break;
    } catch (e) {
      why = e;
    }
  }
  throw why;
};

// Long work is done in short sittings, so the page can draw a frame in between.
const breath = () => {
  let from = performance.now();
  return () => {
    if (performance.now() - from < 4) return null;
    return new Promise((r) => {
      const c = new MessageChannel();
      c.port1.onmessage = () => {
        from = performance.now();
        r();
      };
      c.port2.postMessage(0);
    });
  };
};

const unpack = async (text) => {
  const rest = breath();
  const bin = atob(text.trim());
  const zipped = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) zipped[i] = bin.charCodeAt(i);
  const raw = new Uint8Array(await new Response(new Blob([zipped]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
  let at = 4 + new DataView(raw.buffer).getUint32(0, true);
  const head = JSON.parse(new TextDecoder().decode(raw.subarray(4, at)));
  const column = (n, wide) => {
    const out = wide ? new Uint16Array(n) : new Int8Array(n);
    let last = 0;
    for (let i = 0; i < n; i++) {
      const z = raw[at + i] | (wide ? raw[at + n + i] << 8 : 0);
      out[i] = last += (z >> 1) ^ -(z & 1);
      last = out[i];
    }
    at += wide ? n * 2 : n;
    return out;
  };
  const nodes = {};
  for (const m of head) {
    const [px, py, pz] = [0, 1, 2].map(() => column(m.v, true));
    await rest();
    const n = [0, 1, 2].map(() => column(m.v, false));
    const uv = [0, 1].map(() => column(m.v, true));
    await rest();
    const P = new Float32Array(m.v * 3);
    const N = new Int8Array(m.v * 4);
    const U = new Uint16Array(m.v * 2);
    for (let i = 0; i < m.v; i++) {
      P[i * 3] = m.min[0] + (px[i] / 65535) * m.size[0];
      P[i * 3 + 1] = m.min[1] + (py[i] / 65535) * m.size[1];
      P[i * 3 + 2] = m.min[2] + (pz[i] / 65535) * m.size[2];
      for (let a = 0; a < 3; a++) N[i * 4 + a] = n[a][i];
      U[i * 2] = uv[0][i];
      U[i * 2 + 1] = uv[1][i];
    }
    await rest();
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(P, 3));
    g.setAttribute("normal", new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(N, 4), 3, 0, true));
    g.setAttribute("uv", new THREE.BufferAttribute(U, 2, true));
    g.setIndex(new THREE.BufferAttribute(column(m.i, true), 1));
    const q = new THREE.Quaternion(...m.quaternion);
    nodes[m.name] = { name: m.name, geometry: g, position: new THREE.Vector3(...m.position), rotation: new THREE.Euler().setFromQuaternion(q), scale: new THREE.Vector3(...m.scale) };
  }
  return nodes;
};

const make = (work) =>
  class extends THREE.Loader {
    load(url, done, _progress, failed) {
      this.manager.itemStart(url);
      work(url)
        .then((x) => {
          useRoomStore.getState().arrived();
          done(x);
        }, (e) => {
          this.manager.itemError(url);
          failed?.(e);
        })
        .finally(() => this.manager.itemEnd(url));
    }
  };
const PackLoader = make(async (url) => unpack(await (await get(url)).text()));

// decoded off the main thread, so a big picture never holds up a frame
const PictureLoader = make(async (url) => {
  const blob = await (await get(url)).blob();
  let image;
  try {
    image = await createImageBitmap(blob, { imageOrientation: "none", colorSpaceConversion: "none", premultiplyAlpha: "none" });
  } catch {
    image = new Image();
    image.src = URL.createObjectURL(blob);
    await image.decode();
  }
  const t = new THREE.Texture(image);
  t.name = url;
  t.flipY = false;
  t.generateMipmaps = false;
  t.minFilter = THREE.LinearFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
});

// Put one picture on the graphics chip: in one go while the opening page is up, later in strips,
// one per frame, because a whole one is long enough to miss a beat.
const STRIP = 256;
export const putPicture = async (gl, t, slowly, frame) => {
  const image = t.image;
  if (!image?.width || t.userData.up) return;
  t.userData.up = true;
  t.source.dataReady = !slowly;
  gl.initTexture(t);
  if (slowly) {
    const from = new THREE.Texture(image);
    const area = new THREE.Box2();
    const to = new THREE.Vector2();
    for (let y = 0; y < image.height; y += STRIP) {
      await frame();
      area.min.set(0, y);
      area.max.set(image.width, Math.min(image.height, y + STRIP));
      gl.copyTextureToTexture(from, t, area, to.set(0, y));
    }
  }
  image.close?.(); // it lives on the graphics chip now
};

// phones and small-memory computers get pictures at half the width: a quarter of the memory
const memory = navigator.deviceMemory || 8;
export const lite = { on: Math.min(screen.width, screen.height) < 760 || memory <= 4 || !!navigator.connection?.saveData };

const pack = (part) => `./room/${part}.txt`;
const picture = (name) => `./textures/${lite.on ? "half/" : ""}${name}.webp`;

export const useRoomPart = (part, names) => {
  const nodes = useLoader(PackLoader, pack(part));
  const maps = useLoader(PictureLoader, names.map(picture));
  return { nodes, maps };
};
export const forget = (part, names) => {
  useLoader.clear(PackLoader, pack(part));
  useLoader.clear(PictureLoader, names.map(picture));
};

// flat, baked colour; realism/Realism.jsx swaps it for lit card
export const useCard = (map, side = THREE.FrontSide) => {
  const m = useMemo(() => new THREE.MeshBasicMaterial({ map, alphaTest: 0.6, side }), [map, side]);
  useEffect(() => () => m.dispose(), [m]);
  return m;
};
