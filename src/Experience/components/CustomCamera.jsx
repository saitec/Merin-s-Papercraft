import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { useCurveProgressStore } from "../../store/useCurveProgressStore";
import { useExperienceStore } from "../../store/useExperienceStore";
import { useTourStore } from "../../store/useTourStore";
import { SECTIONS, STOPS } from "../../content/tour";
import { layoutFor } from "../utils/layout";
import { view } from "../realism/view";

// The virtual camera. It parks in front of one wall piece per section and fits that piece into
// the free part of the screen (the "stage", see utils/layout.js) for any window size. Between
// sections it glides along the original camera loop, pulling back a little mid-move, so it never
// cuts through a wall and the seasons and characters keep moving with it.

const FOV = 50;
const UP = new THREE.Vector3(0, 1, 0);
const wrap = (p) => ((p % 1) + 1) % 1;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const curvePose = (curves, p, pos, look) => {
  curves.cameraPathCurve.getPointAt(wrap(p), pos);
  curves.cameraLookAtCurve.getPointAt(wrap(p), look);
};

// Where the camera should sit to read `stop` on a W x H screen.
const stopPose = (curves, stop, W, H) => {
  const pos = new THREE.Vector3();
  const look = new THREE.Vector3();
  if (!stop.focus) {
    curvePose(curves, stop.p, pos, look);
    return { pos, look, ox: 0, oy: 0 };
  }
  const { c, w, h, pitch = 3 } = stop.focus;
  const { stage, mode } = layoutFor(W, H);
  const sw = stage.x1 - stage.x0;
  const sh = stage.y1 - stage.y0;
  const tanH = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
  // phones: every pixel of width goes to the card so its lettering stays readable
  const fill = mode === "stack" && W < 600 ? 1.0 : 0.86;
  // each line of a card you step through leans in a touch closer
  let d = (1 - (stop.focus.lean || 0)) * Math.max((h * H) / (2 * tanH * sh * fill), (w * H) / (2 * tanH * sw * fill));
  d = THREE.MathUtils.clamp(d, 0.9, 22);
  look.set(c[0], c[1], c[2]);
  // the room is round around the origin: face the piece square-on from the room's middle,
  // or along the piece's own facing when it stands at an angle
  const n = stop.focus.n ? new THREE.Vector3(...stop.focus.n).normalize() : new THREE.Vector3(-c[0], 0, -c[2]).normalize();
  // stops in one group share a framing and only drift along the card to the line they're about
  const shift = stop.focus.shift;
  if (shift) {
    const right = new THREE.Vector3().crossVectors(n.clone().negate(), UP).normalize();
    look.addScaledVector(right, shift[0]).addScaledVector(UP, shift[1]);
  }
  const a = THREE.MathUtils.degToRad(pitch);
  pos.copy(look).addScaledVector(n, d * Math.cos(a)).addScaledVector(UP, d * Math.sin(a));
  return {
    pos,
    look,
    ox: W / 2 - (stage.x0 + stage.x1) / 2,
    oy: H / 2 - (stage.y0 + stage.y1) / 2,
  };
};

const CALM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const CustomCamera = () => {
  const { scene, size, set } = useThree();
  const curves = useCurveProgressStore((state) => state.curves);
  const isInfoPanelOpen = useExperienceStore((state) => state.isInfoPanelOpen);

  const cameraGroupRef = useRef();
  const cameraRef = useRef();

  useLayoutEffect(() => {
    set({ camera: cameraRef.current });
  }, [set]);
  useLayoutEffect(() => {
    cameraRef.current.aspect = size.width / size.height;
    cameraRef.current.updateProjectionMatrix();
  }, [size.width, size.height]);

  // what is on screen right now, and the glide in progress
  const now = useRef({ pos: new THREE.Vector3(), look: new THREE.Vector3(), ox: 0, oy: 0, p: 0, bank: 0, yaw: 0, since: 0 });
  const glide = useRef(null);
  const ready = useRef(false);
  const free = useRef({ on: false, tick: 0 });

  const tmp = useRef({
    cA: new THREE.Vector3(),
    lA: new THREE.Vector3(),
    cB: new THREE.Vector3(),
    lB: new THREE.Vector3(),
    c: new THREE.Vector3(),
    l: new THREE.Vector3(),
    offP: new THREE.Vector3(),
    offL: new THREE.Vector3(),
    o2: new THREE.Vector3(),
    d: new THREE.Vector3(),
    right: new THREE.Vector3(),
  });

  const startGlide = (index, instant = false) => {
    const stop = STOPS[index];
    const to = stopPose(curves, stop, window.innerWidth, window.innerHeight);
    const n = now.current;
    if (instant || CALM || !ready.current) {
      n.pos.copy(to.pos);
      n.look.copy(to.look);
      n.ox = to.ox;
      n.oy = to.oy;
      n.p = stop.p;
      glide.current = null;
      ready.current = true;
      useCurveProgressStore.getState().setScrollProgress(wrap(stop.p));
      useTourStore.getState().setArrived(true);
      return;
    }
    // stepping between lines of one card: no new glide round the room, just a short drift along
    // the card while the slow push-in carries on
    const prevStop = STOPS[useTourStore.getState().from];
    const beat = !!(stop.group && prevStop && prevStop.group === stop.group);
    // shortest way round the loop
    let dp = wrap(stop.p) - wrap(n.p);
    if (dp > 0.5) dp -= 1;
    if (dp < -0.5) dp += 1;
    const travel = n.pos.distanceTo(to.pos);
    // a hop along the same wall (three stops on one job card) is a straight push, never a
    // pull-back and return; a real trip round the room still backs off from the walls mid-glide
    const hop = beat || (travel < 2.6 && Math.abs(dp) < 0.02);
    glide.current = {
      from: { pos: n.pos.clone(), look: n.look.clone(), ox: n.ox, oy: n.oy, p: n.p },
      to: { ...to, p: n.p + dp },
      t0: performance.now(),
      beat,
      dur: beat ? 900 : hop ? 1150 : 1000 * THREE.MathUtils.clamp(0.95 + travel * 0.05 + Math.abs(dp) * 1.6, 1.0, 2.2),
      pull: hop ? 0 : THREE.MathUtils.clamp(0.18 + Math.abs(dp) * 2.2 + travel * 0.012, 0.18, 0.6),
      kick: hop ? 0 : 5,
    };
  };

  // follow the tour
  useEffect(() => {
    startGlide(useTourStore.getState().index, true);
    return useTourStore.subscribe((st, prev) => {
      const f = free.current;
      if (st.free && !prev.free) {
        glide.current = null;
        f.on = true;
        return;
      }
      if (!st.free && prev.free) f.on = false;
      if (!st.sentAt && prev.sentAt && st.index === prev.index) startGlide(st.index);
      if (st.index !== prev.index || (prev.free && !st.free)) startGlide(st.index);
    });
    // startGlide only reads refs and the curves
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [curves]);

  // refit when the window changes shape
  useEffect(() => {
    if (!ready.current) return;
    const g = glide.current;
    const stop = STOPS[useTourStore.getState().index];
    if (g) {
      const to = stopPose(curves, stop, size.width, size.height);
      g.to = { ...to, p: g.to.p };
    } else {
      startGlide(useTourStore.getState().index, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size.width, size.height]);

  // dev-only probe for picking wall points from headless captures
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const ray = new THREE.Raycaster();
    window.__probe = {
      pick(nx, ny) {
        ray.setFromCamera({ x: nx * 2 - 1, y: -(ny * 2 - 1) }, cameraRef.current);
        const hits = ray.intersectObjects(scene.children, true).filter((h) => {
          for (let o = h.object; o; o = o.parent) if (!o.visible) return false;
          return true;
        });
        const hit = hits[0];
        return hit ? { p: hit.point.toArray().map((v) => +v.toFixed(3)), name: hit.object.name, n: hit.face && hit.face.normal.clone().transformDirection(hit.object.matrixWorld).toArray().map((v) => +v.toFixed(3)), uv: hit.uv && [+hit.uv.x.toFixed(4), +hit.uv.y.toFixed(4)], map: hit.object.material?.map?.image?.src?.split("/").pop() || hit.object.material?.name, mesh: hit.object.name || hit.object.parent?.name, local: hit.object.worldToLocal(hit.point.clone()).toArray().map((v) => +v.toFixed(3)), geo: hit.object.geometry.uuid.slice(0, 6) } : null;
      },
      go: (i) => useTourStore.getState().go(i),
      project(x, y, z) {
        const c = cameraRef.current;
        c.updateMatrixWorld();
        const v = new THREE.Vector3(x, y, z).project(c);
        return { x: (v.x + 1) / 2 * size.width, y: (1 - v.y) / 2 * size.height, view: c.view && { ...c.view }, aspect: c.aspect, pos: c.getWorldPosition(new THREE.Vector3()).toArray() };
      },
      state: () => ({ ...useTourStore.getState(), glide: !!glide.current, p: now.current.p }),
    };
  }, [scene, size]);

  useFrame((_, delta) => {
    if (isInfoPanelOpen || !ready.current) return;
    const n = now.current;
    const g = glide.current;
    const T = tmp.current;
    const f = free.current;
    const cam = cameraRef.current;

    if (f.on || view.sending) {
      if (view.sending) {
        // follow the note as it leaves
        n.look.lerp(view.plane.pos, 0.05);
        n.pos.lerp(T.c.set(-1.2, 3.7, -3.2), 0.018);
      } else {
        // chase the plane: behind it and a little above, a beat late
        T.c.copy(view.plane.pos).addScaledVector(view.plane.dir, -2);
        T.c.y += 0.62;
        T.l.copy(view.plane.pos).addScaledVector(view.plane.dir, 1.6);
        n.pos.lerp(T.c, 1 - Math.exp(-delta * 3.2));
        n.look.lerp(T.l, 1 - Math.exp(-delta * 4.6));
      }
      n.ox += (0 - n.ox) * 0.08;
      n.oy += (0 - n.oy) * 0.08;
      // keep our place on the original loop, so the seasons and characters follow
      if (f.on && f.tick++ % 8 === 0) {
        let best = Infinity;
        for (let i = 0; i < 90; i++) {
          curves.cameraLookAtCurve.getPointAt(i / 90, T.o2);
          const d = Math.hypot(T.o2.x - n.pos.x * 1.5, T.o2.z - n.pos.z * 1.5);
          if (d < best) {
            best = d;
            f.p = i / 90;
          }
        }
        n.p = f.p;
        useCurveProgressStore.getState().setScrollProgress(wrap(f.p));
      }
    }

    // glides open the lens a touch (a soft dolly-zoom feel), then settle at the fitted lens
    const kick = g && !f.on ? g.kick * Math.sin(Math.PI * Math.min(1, (performance.now() - g.t0) / g.dur)) : 0;

    const fov = f.on ? 58 : FOV + kick;
    if (Math.abs(cam.fov - fov) > 0.01) {
      cam.fov += (fov - cam.fov) * 0.25;
      cam.updateProjectionMatrix();
    }

    if (g && !f.on) {
      const raw = Math.min(1, (performance.now() - g.t0) / g.dur);
      const e = ease(raw);
      const p = g.from.p + (g.to.p - g.from.p) * e;
      // offsets of both ends from the camera loop, blended and pulled back mid-glide
      curvePose(curves, g.from.p, T.cA, T.lA);
      curvePose(curves, g.to.p, T.cB, T.lB);
      curvePose(curves, p, T.c, T.l);
      const k = 1 - g.pull * Math.sin(Math.PI * e);
      T.offP.subVectors(g.from.pos, T.cA).lerp(T.o2.subVectors(g.to.pos, T.cB), e).multiplyScalar(k);
      T.offL.subVectors(g.from.look, T.lA).lerp(T.o2.subVectors(g.to.look, T.lB), e).multiplyScalar(k);
      n.pos.copy(T.c).add(T.offP);
      n.look.copy(T.l).add(T.offL);
      n.ox = g.from.ox + (g.to.ox - g.from.ox) * e;
      n.oy = g.from.oy + (g.to.oy - g.from.oy) * e;
      n.p = p;
      useCurveProgressStore.getState().setScrollProgress(wrap(p));
      if (raw >= 1) {
        n.p = wrap(g.to.p);
        glide.current = null;
        n.since = performance.now();
        useTourStore.getState().setArrived(true);
      }
    }

    // bank into the turn while gliding: roll follows how fast the camera is swinging round
    T.d.subVectors(n.look, n.pos);
    const yaw = Math.atan2(T.d.x, T.d.z);
    let dyaw = yaw - n.yaw;
    if (dyaw > Math.PI) dyaw -= 2 * Math.PI;
    if (dyaw < -Math.PI) dyaw += 2 * Math.PI;
    n.yaw = yaw;
    const rate = delta > 0 ? dyaw / Math.min(delta, 0.1) : 0;
    n.bank += (THREE.MathUtils.clamp(rate * (f.on ? -0.09 : 0.045), f.on ? -0.16 : -0.06, f.on ? 0.16 : 0.06) - n.bank) * (f.on ? 0.05 : 0.08);

    cameraGroupRef.current.position.copy(n.pos);
    cameraGroupRef.current.lookAt(n.look);
    view.look.copy(n.look);
    view.free = f.on;
    view.glide = g && !f.on && glide.current ? Math.min(1, (performance.now() - g.t0) / g.dur) : null;
    view.eye.copy(n.pos);

    // the camera truly rests at a stop, so the picture can settle; the lamp follows the mouse instead
    if (Math.abs(n.bank) < 0.0004 && !g) n.bank = 0;
    const jolt = CALM ? 0 : view.shake * 0.006;
    view.shake = view.shake < 0.02 ? 0 : view.shake * Math.exp(-Math.min(delta, 0.05) * 6);
    const at = performance.now();
    cam.rotation.set(Math.sin(at * 0.071) * jolt, Math.PI + Math.sin(at * 0.093) * jolt, n.bank);

    const W = size.width;
    const H = size.height;
    // look-around mode: hang each card's signpost just above it
    if (f.on) {
      cam.updateWorldMatrix(true, false);
      for (const sec of SECTIONS) {
        const el = document.getElementById(`sign-${sec.id}`);
        if (!el) continue;
        T.o2.set(sec.focus.c[0], sec.focus.c[1] + sec.focus.h * 0.5, sec.focus.c[2]);
        const far = T.o2.distanceTo(n.pos);
        T.o2.project(cam);
        const seen = T.o2.z < 1 && Math.abs(T.o2.x) < 0.95 && Math.abs(T.o2.y) < 0.98 && far < 24;
        el.dataset.on = seen ? "1" : "";
        if (seen) el.style.transform = `translate(${((T.o2.x + 1) / 2) * W}px, ${Math.max(100, ((1 - T.o2.y) / 2) * H)}px) translate(-50%, -100%)`;
      }
    }
    const v = cam.view;
    if (!v || !v.enabled || Math.abs(v.offsetX - n.ox) > 0.01 || Math.abs(v.offsetY - n.oy) > 0.01 || v.fullWidth !== W || v.fullHeight !== H) {
      cam.setViewOffset(W, H, n.ox, n.oy, W, H);
    }
  });

  return (
    <group ref={cameraGroupRef}>
      <perspectiveCamera fov={FOV} near={0.1} far={200} ref={cameraRef} />
    </group>
  );
};

export default CustomCamera;
