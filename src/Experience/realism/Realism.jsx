import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { makePaper, toPaper, uStill } from "./paper";
import { view } from "./view";
import { useTourStore } from "../../store/useTourStore";
import { STOPS } from "../../content/tour";
import { useExperienceStore } from "../../store/useExperienceStore";
import { useRoomStore } from "../../store/useRoomStore";

// The camera and the lamps. While anything moves, a frame is one clean picture, drawn quickly, so
// the beat never drops. Once the camera rests, each new frame moves the lens, the lamps and the
// pixel grid a little and joins the average. That one honest method gives soft shadows, focus and
// clean edges together, with no screen effects pretending to be them.
// The room is dark and one warm spotlight follows the tour, from the upper left, onto the piece
// you are reading. Flying brings the room up a little so you can see where you are going.
// The picture settles into something close to a photograph within a second of arriving.

const UP = new THREE.Vector3(0, 1, 0);
const NIGHT = new THREE.Color(0x5a74c8);
const WARM = new THREE.Color(0xffe2b0);
const SPOT = new THREE.Color(0xffedd6);
const TORCH = new THREE.Vector3();
const ROOM = 11.6; // lamps stay inside the round room

const G = 1.324717957244746;
const r2 = (i, k) => {
  const s = k * 0.381966;
  return [(0.5 + s + i / G) % 1, (0.5 + s * 1.7 + i / (G * G)) % 1];
};
const disc = (u, v) => {
  const r = Math.sqrt(u);
  return [r * Math.cos(v * 6.2832), r * Math.sin(v * 6.2832)];
};

// How sharply to draw, as a share of the full size: while moving, and at rest. A computer that
// runs late steps down one line at once; it is let back up slowly, between stops, where nobody
// can see the change. The canvas itself never changes size, because that alone costs a frame.
const LEVELS = [
  { move: 0.86, rest: 1 },
  { move: 0.7, rest: 0.9 },
  { move: 0.56, rest: 0.76 },
  { move: 0.44, rest: 0.6 },
];

const QUAD = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }";
const quad = (fragmentShader, uniforms) =>
  new THREE.ShaderMaterial({ vertexShader: QUAD, fragmentShader, uniforms, depthTest: false, depthWrite: false, toneMapped: false });

// The lamps, in units of the framed piece's distance: right, up, toward the camera.
const LAMPS = [
  // key: a big cool softbox, high and to the left
  { at: [-0.62, 0.72, 0.66], size: 0.34, level: 1.5, color: 0xeef3ff, reach: 0.72, map: 2048 },
  // the fill: a wide, faint panel beside the camera, so shadows never go flat or black
  { at: [0.42, 0.25, 1.0], size: 1.1, level: 0.42, color: 0xfff1df, reach: 1.3, map: 1024 },
  // a warm practical raking along the wall from the right
  { at: [1.05, 0.3, 0.34], size: 0.22, level: 0.62, color: 0xff9d52, reach: 0.95, map: 1024 },
];

const Realism = () => {
  const { gl, scene, camera, size, setDpr } = useThree();
  const ready = useExperienceStore((s) => s.isSceneReady);
  const phone = size.width < 760;
  const paper = useMemo(makePaper, []);

  const E = useMemo(() => {
    const rt = (type, depth, samples = 0) =>
      new THREE.WebGLRenderTarget(4, 4, { type, samples, depthBuffer: depth, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false });
    const lamps = LAMPS.map((d) => {
      const l = new THREE.SpotLight(d.color, 0, 0, 0.6, 1, 2);
      l.castShadow = true;
      l.shadow.mapSize.set(phone ? d.map / 2 : d.map, phone ? d.map / 2 : d.map);
      l.shadow.bias = -0.0006;
      l.shadow.normalBias = 0.02;
      l.shadow.radius = 2;
      l.shadow.camera.near = 0.4;
      l.shadow.camera.far = 40;
      l.shadow.autoUpdate = false;
      return l;
    });
    return {
      lamps,
      ambient: new THREE.HemisphereLight(0xdfe6ff, 0xffc890, 0.9),
      moon: new THREE.PointLight(0xa9c0ff, 0, 0, 2),
      fire: new THREE.PointLight(0xff8a3c, 0, 0, 2),
      spark: new THREE.PointLight(0xffc36b, 0, 0, 2),
      one: rt(THREE.HalfFloatType, true, 4),
      A: rt(THREE.FloatType, false),
      B: rt(THREE.FloatType, false),
      mesh: Object.assign(new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), { frustumCulled: false }),
      dot: new THREE.WebGLRenderTarget(1, 1),
      warm: new THREE.Scene(),
      plain: new THREE.MeshBasicMaterial(),
      qs: new THREE.Scene(),
      qc: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1),
      add: quad(
        `uniform sampler2D a, b; uniform float k, keep, fresh;
        void main() {
          ivec2 p = ivec2(gl_FragCoord.xy);
          vec4 s = texelFetch(b, p, 0), h = texelFetch(a, p, 0);
          s.rgb = min(max(s.rgb, 0.), 4.);
          float live = 1. - s.a;
          float mask = max(live, h.a * keep);         // where something moved lately, trust the new picture more
          float w = max(k, mask * fresh);
          gl_FragColor = vec4(mix(h.rgb, s.rgb, k >= 1. ? 1. : w), k >= 1. ? live : mask);
        }`,
        { a: { value: null }, b: { value: null }, k: { value: 1 }, keep: { value: 0.96 }, fresh: { value: 0.3 } },
      ),
      grade: quad(
        `varying vec2 vUv; uniform sampler2D a; uniform float asp, seed, expo, beam, wide; uniform vec2 from, onto, area;
        // the picture may be drawn smaller than the window: read it smoothly between its pixels
        vec3 look(vec2 uv) {
          vec2 p = uv * area - .5, f = fract(p); ivec2 i = ivec2(floor(p)), m = ivec2(area) - 1, o = ivec2(0);
          vec3 a0 = texelFetch(a, clamp(i, o, m), 0).rgb, a1 = texelFetch(a, clamp(i + ivec2(1, 0), o, m), 0).rgb;
          vec3 b0 = texelFetch(a, clamp(i + ivec2(0, 1), o, m), 0).rgb, b1 = texelFetch(a, clamp(i + 1, o, m), 0).rgb;
          return mix(mix(a0, a1, f.x), mix(b0, b1, f.x), f.y);
        }
        float h(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031 + seed * .013); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
        // highlights roll off like film; everything under them keeps its printed colour
        vec3 film(vec3 c) { vec3 x = max(c - .62, 0.); return min(c, .62) + .38 * (1. - exp(-x / .38)); }
        void main() {
          vec2 q = (vUv - .5) * vec2(min(1., asp), min(1., 1. / asp));
          vec3 c = look(vUv) * expo;
          // the air in the beam catches a little of the light
          vec2 s = vec2(asp, 1.), o = (vUv - from) * s, x = (onto - from) * s;
          float len = length(x), t = dot(o, x) / (len * len), side = abs(o.x * x.y - o.y * x.x) / len;
          float hw = wide * mix(.12, 1., clamp(t, 0., 1.));
          c += vec3(1., .74, .44) * beam * exp(-1.6 * side * side / (hw * hw)) * smoothstep(-.1, .25, t) * (1. - smoothstep(.5, 1.1, t));
          c *= mix(1., 1. - smoothstep(.18, .8, length(q) * 1.1), .34 + step(.001, beam) * .22);
          c = film(c);
          c = mix(12.92 * c, 1.055 * pow(max(c, 1e-6), vec3(1. / 2.4)) - .055, step(.0031308, c));
          c = mix(c, c * c * (3. - 2. * c), .16);
          c = c * .99 + vec3(.75, .95, 1.35) * .008;
          float l = dot(c, vec3(.3, .59, .11));
          c += (h(gl_FragCoord.xy) + h(gl_FragCoord.xy + 61.7) - 1.) * .022 * (1. - l * .6);
          gl_FragColor = vec4(c, 1.);
        }`,
        { a: { value: null }, asp: { value: 1 }, seed: { value: 0 }, expo: { value: 1 }, beam: { value: 0 }, wide: { value: 0.3 }, from: { value: new THREE.Vector2() }, onto: { value: new THREE.Vector2() }, area: { value: new THREE.Vector2(4, 4) } },
      ),
    };
  }, [phone]);

  const st = useRef({ n: 0, i: 0, w: 0, h: 0, W: 0, H: 0, ms: 16, slow: 0, level: 0, bad: 0, good: 0, tries: 0, soft: 0, turn: 0, eye: new THREE.Vector3(), quat: new THREE.Quaternion(), look: null, d: 5 });

  // hang the lamps; as each part of the room arrives, swap its flat materials for lit card
  useEffect(() => {
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFShadowMap;
    gl.toneMapping = THREE.NoToneMapping;
    E.qs.add(E.mesh);
    scene.add(E.ambient, E.moon, E.fire, E.spark, ...E.lamps, ...E.lamps.map((l) => l.target));
    const made = new Map();
    const relight = () => {
      scene.traverse((o) => {
        const src = o.material;
        if (!o.isMesh || !src?.isMeshBasicMaterial || src.userData.unlit) return;
        let live = false;
        for (let q = o; q; q = q.parent) live ||= q.userData.live;
        const key = `${src.uuid}${live}`;
        if (!made.has(key)) made.set(key, toPaper(src, paper, live));
        o.material = made.get(key);
        o.castShadow = o.receiveShadow = !src.transparent;
        o.receiveShadow = !o.userData.noShade;
      });
      st.current.glow = [...made.values()].filter((m) => m.userData.glow);
    };
    relight();
    view.relight = relight;
    view.nudge = () => (st.current.n = Math.min(st.current.n, 6)); // something new is in the room: let it in quickly
    // Everything below happens before a part of the room is shown, so that showing it costs nothing.
    // Shaders are built for the picture we really draw into, on the browser's own threads.
    view.prime = (root) => {
      const old = gl.getRenderTarget();
      gl.setRenderTarget(E.one);
      const done = gl.compileAsync(root, camera, scene);
      gl.setRenderTarget(old);
      return done.catch(() => {});
    };
    view.warm = (shapes) => {
      E.warm.clear();
      for (const g of shapes) E.warm.add(Object.assign(new THREE.Mesh(g, E.plain), { frustumCulled: false }));
      const old = gl.getRenderTarget();
      gl.setRenderTarget(E.dot);
      gl.render(E.warm, E.qc);
      gl.setRenderTarget(old);
      E.warm.clear();
    };
    // One drawing of everything there is, hidden moments included, behind the opening page. What
    // the graphics chip meets here for the first time it won't stop to think about later.
    view.rehearse = () => {
      const was = [];
      let print = null;
      scene.traverse((o) => {
        was.push([o, o.visible, o.frustumCulled]);
        o.visible = true;
        o.frustumCulled = false;
        if (o.material?.alphaTest > 0.5) print ||= o.material.map;
      });
      // the later quarters are printed on both sides
      const both = new THREE.Mesh(new THREE.PlaneGeometry(0.01, 0.01), toPaper(new THREE.MeshBasicMaterial({ map: print, alphaTest: 0.6, side: THREE.DoubleSide }), paper, false));
      both.castShadow = both.receiveShadow = true;
      both.frustumCulled = false;
      scene.add(both);
      E.lamps.forEach((l) => (l.shadow.needsUpdate = true));
      const old = gl.getRenderTarget();
      gl.setRenderTarget(E.one);
      gl.render(scene, camera);
      gl.setRenderTarget(old);
      scene.remove(both);
      both.geometry.dispose();
      was.forEach(([o, seen, cull]) => {
        o.visible = seen;
        o.frustumCulled = cull;
      });
    };
    if (import.meta.env.DEV) window.__realism = { E, st: st.current, scene, gl };
    return () => {
      view.relight = view.nudge = view.prime = view.warm = view.rehearse = null;
      scene.remove(E.ambient, E.moon, E.fire, E.spark, ...E.lamps, ...E.lamps.map((l) => l.target));
      made.forEach((m) => m.dispose());
    };
  }, [E, gl, scene, camera, paper]);

  // how many pixels the window gets: sharp on a good computer, lighter on a phone
  useEffect(() => {
    const area = size.width * size.height;
    const cap = phone ? 0.95e6 : 2.3e6;
    const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(cap / area));
    setDpr(dpr);
  }, [size.width, size.height, phone, setDpr]);

  const v = useMemo(() => Array.from({ length: 8 }, () => new THREE.Vector3()), []);
  const buf = useMemo(() => new THREE.Vector2(), []);
  const proj = useMemo(() => new THREE.Matrix4(), []);

  useFrame((_, delta) => {
    const s = st.current;
    if (!ready) return;
    s.tick = (s.tick || 0) + 1;
    const ex = useExperienceStore.getState();
    if (s.tick === 4 && !ex.isExperienceReady) ex.setIsExperienceReady(true);
    // behind the newspaper the picture stands still; left alone for a while, it draws half as often
    if (ex.isInfoPanelOpen) return;
    const quiet = s.still > 3 && !view.busy && !view.words && view.now - view.steerAt > 15000;
    if (quiet && s.tick & 1) return;
    gl.getDrawingBufferSize(buf);
    if (buf.x !== s.W || buf.y !== s.H) {
      s.W = buf.x;
      s.H = buf.y;
      for (const t of [E.one, E.A, E.B]) t.setSize(s.W, s.H);
      s.n = 0;
    }

    scene.matrixWorldAutoUpdate = true;
    scene.updateMatrixWorld();
    camera.updateMatrixWorld();
    scene.matrixWorldAutoUpdate = false;

    // is the camera at rest?
    const eye = v[0].setFromMatrixPosition(camera.matrixWorld);
    const q = camera.getWorldQuaternion(new THREE.Quaternion());
    const moved = eye.distanceTo(s.eye) > 1e-4 || q.angleTo(s.quat) > 1e-4 || !proj.equals(camera.projectionMatrix);
    s.eye.copy(eye);
    s.quat.copy(q);
    proj.copy(camera.projectionMatrix);
    // hold the beat. A few late frames close together and we draw smaller from the next one on
    const late = view.gap > view.step * 1.45 && view.gap < 250;
    s.bad = Math.max(0, s.bad + (late ? 1 : -0.1));
    s.good = late ? 0 : s.good + 1;
    if (view.gap < 250) s.ms += (view.gap - s.ms) * 0.05;
    if (s.bad > 3.5 && s.tick > 20) {
      if (s.level < LEVELS.length - 1) s.level++;
      s.bad = s.good = 0;
    } else if (moved && !s.gone && s.level && s.good > 1200 && s.tries < 2) {
      s.level--;
      s.good = 0;
      s.tries++;
    }
    s.gone = moved;
    // a chip that can't keep up even at its lightest gets pictures instead
    if (++s.slow > 45) {
      s.slow = 0;
      s.lost = s.ms > 85 && s.level === LEVELS.length - 1 ? (s.lost || 0) + 1 : 0;
      if (s.lost > 4) return useRoomStore.getState().useStills();
    }
    const share = LEVELS[s.level][moved || view.free ? "move" : "rest"];
    const wide = Math.round(s.W * share);
    const tall = Math.round(s.H * share);
    if (wide !== s.w || tall !== s.h) {
      s.w = wide;
      s.h = tall;
      s.n = 0;
      for (const t of [E.one, E.A, E.B]) t.viewport.set(0, 0, wide, tall);
    }
    if (moved) s.n = 0;
    const was = s.still || 0;
    s.still = moved ? 0 : was + delta;
    if (was < 2 && s.still >= 2) s.n = 20;

    // what the lamps are pointed at: they swing after the camera a beat late, like someone moving them
    const target = v[1].copy(view.look);
    const tour = useTourStore.getState();
    const mail = !!tour.sentAt; // a note is on its way: the beam goes with it
    if (view.free || mail) target.copy(view.plane.pos);
    const dist = view.free ? 6.5 : Math.max(1.6, target.distanceTo(eye));
    if (!s.look) {
      s.look = target.clone();
      s.d = dist;
    }
    const f = 1 - Math.exp(-Math.min(delta, 0.05) * 5);
    s.look.lerp(target, f);
    s.d += (dist - s.d) * f;
    const N = v[2].subVectors(eye, s.look).setY(0).normalize();
    const R = v[3].crossVectors(UP, N);
    // the key leans toward the pointer, so shadows slide over the paper as you move
    s.px = (s.px || 0) + (view.px - (s.px || 0)) * 0.04;
    s.py = (s.py || 0) + (view.py - (s.py || 0)) * 0.04;
    const t = view.now / 1000;
    const leanX = (phone ? 0 : s.px * 0.3) + Math.sin(t * 0.23) * 0.05;
    const leanY = (phone ? 0 : s.py * 0.16) + Math.sin(t * 0.17) * 0.03;
    // lamps off: the room goes to moonlight and the key lamp becomes a torch in your hand
    s.nk = (s.nk || 0) + ((useTourStore.getState().night ? 1 : 0) - (s.nk || 0)) * (1 - Math.exp(-Math.min(delta, 0.05) * 4));
    const nk = s.nk;
    const dawn = view.dawn;
    // one lamp on the piece in front of you, the rest of the room nearly dark
    const F = STOPS[tour.index].focus;
    s.sp = (s.sp ?? 1) + ((view.free ? 0 : mail ? 0.45 : 1) - (s.sp ?? 1)) * (1 - Math.exp(-Math.min(delta, 0.05) * 3));
    const sp = s.sp;
    const pool = tour.intro || mail ? s.d * 0.62 : view.free ? 3.1 : Math.max(F.w * 0.54, F.h * 0.8, 1.35);
    s.pool = (s.pool || pool) + (pool - (s.pool || pool)) * f;
    E.ambient.intensity = ((0.95 - 0.89 * sp) * (1 - nk) + 0.14 * nk) * (0.12 + 0.88 * dawn);
    E.ambient.color.setHex(0xdfe6ff).lerp(NIGHT, nk);
    E.ambient.groundColor.setHex(0xffc890).lerp(NIGHT, nk);
    const flick = 0.85 + 0.15 * Math.sin(t * 11) * Math.sin(t * 7.3);
    E.moon.position.set(-8.4, 3.4, -8.4);
    E.moon.intensity = nk * 26;
    E.fire.position.copy(view.fire);
    E.fire.position.y += 0.5;
    E.fire.intensity = (2 + nk * 9) * flick;
    E.spark.position.copy(view.spark.pos);
    E.spark.intensity = view.spark.on * s.d * s.d * (0.08 + nk * 0.12);
    s.glow?.forEach((m) => (m.emissiveIntensity = m.userData.glow * (0.55 + nk * 0.4)));
    const aimed = s.look.clone();
    if (nk > 0.01 && !view.touch) {
      const ray = new THREE.Vector3(view.px, view.py, 0.5).unproject(camera).sub(eye).normalize();
      aimed.lerp(ray.multiplyScalar(s.d).add(eye), nk);
    }
    s.aim = s.aim ? s.aim.lerp(aimed, 0.2) : aimed.clone();
    // how quickly the average may forget: fast while the light itself is changing
    const busy = view.busy || view.words;
    uStill.value = busy || s.still < 1.6 ? 0 : 1;
    const swift = dawn < 1 || s.aim.distanceTo(aimed) > 0.02 || (nk > 0.01 && nk < 0.99);
    const floor = moved ? 0 : swift ? 1 / 8 : busy || s.still < 2 || nk > 0.5 ? 1 / 18 : 1 / 96;
    // focus pull: the lens opens and the shadows soften as the picture comes to rest. While things
    // still move there is only one drawing per frame, so lens and lamps hold nearly still too
    s.soft += ((moved || view.free ? 0 : busy ? 0.3 : 1) - s.soft) * (moved ? 0.3 : 0.05);

    const base = proj.clone();
    const pos = camera.matrixWorld.clone();
    const X = v[4].setFromMatrixColumn(pos, 0);
    const Y = v[5].setFromMatrixColumn(pos, 1);
    const Z = v[6].setFromMatrixColumn(pos, 2).negate();
    const want = view.focus || Math.max(1, v[7].subVectors(view.look, eye).dot(Z));
    s.focus = s.focus ? s.focus + (want - s.focus) * 0.12 : want;
    const focus = s.focus;
    const ap = focus * 0.0125 * s.soft;
    {
      const i = moved ? s.i : s.i++;
      const [lx, ly] = disc(...r2(i, 0)).map((a) => a * ap);
      const [jx, jy] = r2(i, 1).map((a) => (a * 2 - 1) * s.soft);
      camera.matrixWorld.copy(pos);
      const m = camera.matrixWorld.elements;
      m[12] += X.x * lx + Y.x * ly;
      m[13] += X.y * lx + Y.y * ly;
      m[14] += X.z * lx + Y.z * ly;
      camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
      const P = camera.projectionMatrix.copy(base).elements;
      P[8] += (-P[0] * lx) / focus + jx / s.w;
      P[9] += (-P[5] * ly) / focus + jy / s.h;
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
      camera.matrixWorldAutoUpdate = false;

      E.lamps.forEach((l, k) => {
        const d = LAMPS[k];
        // at a stop the other two lamps are nearly out: their shadows take turns
        l.shadow.radius = (k ? 2 : 3) + 4 * (1 - s.soft);
        if (k && (s.turn + k) % 2 && s.lit) return;
        const D = s.d;
        const [u, w] = r2(i, 2 + k).map((q) => 0.5 + (q - 0.5) * s.soft);
        const a = k ? 0 : 1;
        const x = (d.at[0] + leanX * a + (u - 0.5) * d.size) * D;
        const y = (d.at[1] + leanY * a + (w - 0.5) * d.size) * D;
        l.position.copy(s.look).addScaledVector(R, x).addScaledVector(N, d.at[2] * D);
        l.position.y = THREE.MathUtils.clamp(l.position.y + y, 0.3, 6.4);
        const rad = Math.hypot(l.position.x, l.position.z);
        if (rad > ROOM) {
          l.position.x *= ROOM / rad;
          l.position.z *= ROOM / rad;
        }
        let level = d.level * dawn;
        let reach = d.reach * D;
        l.color.setHex(d.color);
        l.target.position.copy(s.look);
        if (k === 0) {
          level *= 1.75;
          reach = s.pool * 1.12;
          l.penumbra = 0.72 + 0.28 * nk;
          l.color.copy(SPOT);
        } else level *= k === 1 ? 0.75 - 0.67 * sp : 0.85 - 0.67 * sp;
        if (k === 0 && nk > 0) {
          // the torch: held beside the camera, a tight warm pool where you point
          TORCH.copy(eye).addScaledVector(R, (0.16 + (u - 0.5) * 0.06) * D).addScaledVector(UP, (0.12 + (w - 0.5) * 0.06) * D);
          l.position.lerp(TORCH, nk);
          l.target.position.copy(s.aim);
          reach += ((view.touch ? 0.5 : 0.36) * D - reach) * nk;
          l.color.lerp(WARM, nk);
        } else if (k) level *= 1 - nk * (k === 1 ? 0.86 : 0.8);
        const far = l.position.distanceTo(l.target.position);
        l.angle = Math.min(1.25, Math.atan(reach / far));
        l.intensity = level * Math.PI * far * far;
        l.updateMatrixWorld();
        l.target.updateMatrixWorld();
        l.shadow.needsUpdate = true;
      });
      s.lit = true;
      s.turn++;

      gl.setRenderTarget(E.one);
      gl.render(scene, camera);
      const U = E.add.uniforms;
      U.a.value = E.A.texture;
      U.b.value = E.one.texture;
      // for the first moments badges are still folding up, so forget quickly; then settle
      // a moving piece is nearly all new each frame, however few samples that frame has
      U.fresh.value = moved ? 1 : busy ? 0.7 : 0.14;
      U.k.value = Math.max(1 / (s.n + 1), floor);
      E.mesh.material = E.add;
      gl.setRenderTarget(E.B);
      gl.render(E.qs, E.qc);
      [E.A, E.B] = [E.B, E.A];
      s.n++;
    }
    camera.matrixWorld.copy(pos);
    camera.projectionMatrix.copy(base);
    camera.projectionMatrixInverse.copy(base).invert();
    camera.matrixWorldAutoUpdate = true;
    scene.matrixWorldAutoUpdate = true;

    const g = E.grade.uniforms;
    g.a.value = E.A.texture;
    g.area.value.set(s.w, s.h);
    g.asp.value = s.w / s.h;
    g.seed.value = s.i % 7;
    const lampAt = v[4].copy(s.look).addScaledVector(R, LAMPS[0].at[0] * s.d).addScaledVector(N, LAMPS[0].at[2] * s.d);
    lampAt.y = THREE.MathUtils.clamp(lampAt.y + LAMPS[0].at[1] * s.d, 0.3, 6.4);
    const inView = v[5].copy(lampAt).applyMatrix4(camera.matrixWorldInverse).z < -0.05;
    lampAt.project(camera);
    const hit = v[6].copy(s.look).project(camera);
    g.from.value.set(lampAt.x / 2 + 0.5, lampAt.y / 2 + 0.5);
    g.onto.value.set(hit.x / 2 + 0.5, hit.y / 2 + 0.5);
    g.wide.value = (s.pool / (s.d * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * 2)) * 0.8;
    g.beam.value = inView ? 0.085 * dawn * sp * (1 - nk) : 0;
    E.mesh.material = E.grade;
    gl.setRenderTarget(null);
    gl.render(E.qs, E.qc);
  }, 1);

  return null;
};

export default Realism;
