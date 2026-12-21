import { useFrame, useThree } from "@react-three/fiber";
import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { PerspectiveCamera } from "@react-three/drei";
import { useCurveProgressStore } from "../../store/useCurveProgressStore";
import { useResponsiveStore } from "../../store/useResponsiveStore";
import { useExperienceStore } from "../../store/useExperienceStore";
import { useTourStore } from "../../store/useTourStore";
import { STOPS } from "../../content/tour";
import { layoutFor } from "../utils/layout";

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
export const stopPose = (curves, stop, W, H) => {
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
  let d = Math.max((h * H) / (2 * tanH * sh * fill), (w * H) / (2 * tanH * sw * fill));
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

const CustomCamera = () => {
  const { pointer, scene, size } = useThree();
  const curves = useCurveProgressStore((state) => state.curves);
  const isInfoPanelOpen = useExperienceStore((state) => state.isInfoPanelOpen);

  const cameraGroupRef = useRef();
  const cameraRef = useRef();
  const currentPointer = useRef(new THREE.Vector2(0, 0));

  // what is on screen right now, and the glide in progress
  const now = useRef({ pos: new THREE.Vector3(), look: new THREE.Vector3(), ox: 0, oy: 0, p: 0, push: 0, bank: 0, yaw: 0, since: 0 });
  const glide = useRef(null);
  const ready = useRef(false);
  // free roam: where on the loop you are, where you look, how far you've zoomed (targets + eased values)
  const free = useRef({ on: false, p: 0, pT: 0, yaw: 0, yawT: 0, pitch: 0, pitchT: 0, zoom: 1, zoomT: 1, last: 0 });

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
    if (instant || !ready.current) {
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
    if (!beat) {
      // keep the slow push-in we had while reading: the glide starts from exactly what was on screen
      n.pos.lerp(n.look, n.push);
      n.push = 0;
    }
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
        Object.assign(f, { on: true, p: now.current.p, pT: now.current.p, yaw: 0, yawT: 0, pitch: 0, pitchT: 0, zoomT: 1, last: performance.now() });
        return;
      }
      if (!st.free && prev.free) f.on = false;
      if (st.index !== prev.index || (prev.free && !st.free)) startGlide(st.index);
    });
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
  }, [size.width, size.height]);

  // free-roam input: scroll circles the room, drag looks around, pinch / ctrl+scroll zooms.
  // On touch screens a sideways drag circles the room and an up-down drag tilts.
  useEffect(() => {
    const f = free.current;
    const active = () => {
      const ex = useExperienceStore.getState();
      return f.on && ex.isExperienceReady && !ex.isInfoPanelOpen && !useTourStore.getState().readerOpen;
    };
    const ui = (e) => e.target.closest?.(".tour-nav, .free-hint, .info-panel, #info-button, button, a, .reader");
    const touched = () => (f.last = performance.now());
    const zoomBy = (k) => (f.zoomT = THREE.MathUtils.clamp(f.zoomT * k, 0.7, 3.2));
    const pitchBy = (v) => (f.pitchT = THREE.MathUtils.clamp(f.pitchT + v, -0.55, 0.5));

    const onWheel = (e) => {
      if (!active() || ui(e)) return;
      e.preventDefault();
      touched();
      const d = e.deltaMode === 1 ? e.deltaY * 30 : e.deltaY;
      if (e.ctrlKey || e.metaKey) zoomBy(Math.exp(-THREE.MathUtils.clamp(d, -25, 25) * 0.01));
      else f.pT += (d + (e.deltaMode === 1 ? e.deltaX * 30 : e.deltaX)) * 0.00016;
    };
    const ptrs = new Map();
    let pinch = 0;
    const onDown = (e) => {
      if (!active() || ui(e)) return;
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY, type: e.pointerType });
      if (ptrs.size === 2) {
        const [a, b] = [...ptrs.values()];
        pinch = Math.hypot(a.x - b.x, a.y - b.y);
      }
      document.documentElement.dataset.dragging = "1";
      touched();
    };
    const onMove = (e) => {
      const prev = ptrs.get(e.pointerId);
      if (!prev || !active()) return;
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      prev.x = e.clientX;
      prev.y = e.clientY;
      touched();
      if (ptrs.size >= 2) {
        const [a, b] = [...ptrs.values()];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinch > 0) zoomBy(dist / pinch);
        pinch = dist;
        return;
      }
      if (prev.type === "touch") {
        f.pT -= dx * 0.0006;
        pitchBy(dy * 0.003);
      } else {
        f.yawT += dx * 0.004;
        pitchBy(dy * 0.0035);
      }
    };
    const onUp = (e) => {
      ptrs.delete(e.pointerId);
      if (ptrs.size < 2) pinch = 0;
      if (!ptrs.size) delete document.documentElement.dataset.dragging;
    };
    const onKey = (e) => {
      if (!active()) return;
      const k = e.key;
      const map = { ArrowRight: [0.035, 0], ArrowDown: [0.035, 0], " ": [0.035, 0], PageDown: [0.07, 0], ArrowLeft: [-0.035, 0], ArrowUp: [-0.035, 0], PageUp: [-0.07, 0] };
      if (map[k]) {
        e.preventDefault();
        f.pT += map[k][0];
        touched();
      } else if (k === "+" || k === "=") {
        zoomBy(1.2);
        touched();
      } else if (k === "-" || k === "_") {
        zoomBy(1 / 1.2);
        touched();
      } else if (k === "Home" || k === "Escape") {
        useTourStore.getState().go(0);
      }
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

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
      state: () => ({ ...useTourStore.getState(), glide: !!glide.current, freeCam: { ...free.current } }),
    };
  }, [scene, size]);

  useFrame((_, delta) => {
    if (isInfoPanelOpen || !ready.current) return;
    const n = now.current;
    const g = glide.current;
    const T = tmp.current;
    const f = free.current;
    const cam = cameraRef.current;

    if (f.on) {
      // drift on round the room by itself once you let go for a few seconds
      const t = performance.now();
      if (t - f.last > 3500) f.pT += Math.min(0.05, delta) * 0.012;
      f.p += (f.pT - f.p) * 0.06;
      f.yaw += (f.yawT - f.yaw) * 0.12;
      f.pitch += (f.pitchT - f.pitch) * 0.12;
      f.zoom += (f.zoomT - f.zoom) * 0.1;
      curvePose(curves, f.p, T.c, T.l);
      T.d.subVectors(T.l, T.c).applyAxisAngle(UP, f.yaw);
      T.right.crossVectors(T.d, UP).normalize();
      T.d.applyAxisAngle(T.right, f.pitch);
      T.l.copy(T.c).add(T.d);
      n.pos.lerp(T.c, 0.06);
      n.look.lerp(T.l, 0.08);
      n.ox += (0 - n.ox) * 0.08;
      n.oy += (0 - n.oy) * 0.08;
      n.push += (0 - n.push) * 0.1;
      n.p = f.p;
      useCurveProgressStore.getState().setScrollProgress(wrap(f.p));
    }

    // glides open the lens a touch (a soft dolly-zoom feel), then settle at the fitted lens
    const kick = g && !f.on ? g.kick * Math.sin(Math.PI * Math.min(1, (performance.now() - g.t0) / g.dur)) : 0;

    // free roam zooms with the lens; the tour always frames with the 50 degree lens
    const fov = f.on ? FOV / f.zoom : FOV + kick;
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
    } else if (!f.on) {
      // reading: ease slowly toward the piece (a dolly), about 6% of the distance in a few seconds
      // on a card you step through line by line, each line leans in a little further
      const si = useTourStore.getState().index;
      const st = STOPS[si];
      let lean = 0;
      for (let j = si - 1; st.group && j >= 0 && STOPS[j].group === st.group; j--) lean++;
      n.push += (0.06 + lean * 0.025 - n.push) * (1 - Math.exp(-Math.min(delta, 0.1) / 3.4));
    }

    // bank into the turn while gliding: roll follows how fast the camera is swinging round
    T.d.subVectors(n.look, n.pos);
    const yaw = Math.atan2(T.d.x, T.d.z);
    let dyaw = yaw - n.yaw;
    if (dyaw > Math.PI) dyaw -= 2 * Math.PI;
    if (dyaw < -Math.PI) dyaw += 2 * Math.PI;
    n.yaw = yaw;
    const rate = delta > 0 ? dyaw / Math.min(delta, 0.1) : 0;
    n.bank += (THREE.MathUtils.clamp(rate * 0.045, -0.06, 0.06) - n.bank) * 0.08;

    cameraGroupRef.current.position.copy(n.pos).addScaledVector(T.d, n.push);
    cameraGroupRef.current.lookAt(n.look);

    // a little hand-held drift that follows the mouse (none on touch screens)
    const isMobile = useResponsiveStore.getState().isMobile;
    currentPointer.current.lerp(isMobile || f.on ? { x: 0, y: 0 } : pointer, 0.06);
    const tt = performance.now() / 1000;
    const sway = f.on ? 0 : 1;
    cam.position.set(
      currentPointer.current.x * 0.06 + Math.sin(tt * 0.55) * 0.018 * sway,
      currentPointer.current.y * 0.04 + Math.sin(tt * 0.41) * 0.012 * sway,
      0,
    );
    cam.rotation.set(
      -currentPointer.current.y * 0.012,
      Math.PI - currentPointer.current.x * 0.012,
      n.bank + Math.sin(tt * 0.33) * 0.0035 * sway,
    );

    const W = size.width;
    const H = size.height;
    const v = cam.view;
    if (!v || !v.enabled || Math.abs(v.offsetX - n.ox) > 0.01 || Math.abs(v.offsetY - n.oy) > 0.01 || v.fullWidth !== W || v.fullHeight !== H) {
      cam.setViewOffset(W, H, n.ox, n.oy, W, H);
    }
  });

  return (
    <group ref={cameraGroupRef}>
      <PerspectiveCamera makeDefault fov={FOV} near={0.1} far={200} ref={cameraRef} />
    </group>
  );
};

export default CustomCamera;
