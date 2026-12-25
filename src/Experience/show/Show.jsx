import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { STOPS } from "../../content/tour";
import { useTourStore } from "../../store/useTourStore";
import { useExperienceStore } from "../../store/useExperienceStore";
import { frameOf, view } from "../realism/view";
import { C, card, cut, ease, group, poly } from "./cut";
import { PIECES } from "./pieces";
import { makePlane } from "./plane";
import { makeBits, makeDarts } from "./toss";

// What happens in the room. Merin's letter folds itself into a plane and flies ahead of you from
// card to card; each card has its own paper moment when you arrive; in look-around mode the plane
// is yours to fly, and at the end it carries your note out through the moon gate.

const UP = new THREE.Vector3(0, 1, 0);
const CALM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const INTRO = 4.4; // seconds: the letter, the fold, take-off
const FOLD = [0.9, 2.9];
const SEND = { fold: [2.1, 3.7], fly: 3.8, end: 8.8 }; // the note: read it, fold it, off it goes
const FLY = { speed: 2.5, rim: 7.4, low: 1.5, high: 5.3 };
const MOON = new THREE.Vector3(-9.6, 3.1, -9.6);

// where the plane waits at each stop, in card widths from the card's middle
const PERCH = { front: [0.36, 0.33], about: [-0.36, 0.33], favs: [-0.3, 0.32], years: [-0.44, -0.34], mywork: [-0.42, 0.3], loop: [-0.4, 0.34], puma: [-0.36, 0.33], ai: [-0.36, 0.33], client: [-0.36, 0.36], launches: [-0.42, -0.3], schumi: [0.56, 0.14], classifieds: [0.16, 0.3], goodbye: [0.26, 0.26] };

const hoop = (i) => {
  const g = group();
  const cols = [C.red, C.cream, C.teal, C.gold, C.pink];
  for (let k = 0; k < 20; k++) {
    const a = (k / 20) * Math.PI * 2;
    const s = cut(poly([[-0.112, -0.045], [0.112, -0.045], [0.1, 0.045], [-0.1, 0.045]]), k % 2 ? C.cream : cols[i], -0.05, 0.1);
    s.material = card(k % 2 ? C.cream : cols[i], { glow: 0.5 });
    s.position.set(Math.cos(a) * 0.68, Math.sin(a) * 0.68, 0);
    s.rotation.z = a - Math.PI / 2 + Math.PI;
    g.add(s);
  }
  const a = (i / 5) * Math.PI * 2 + 0.5;
  g.position.set(Math.cos(a) * 6.2, [2.4, 3.6, 2.8, 4.1, 3.1][i], Math.sin(a) * 6.2);
  g.rotation.y = -a;
  return g;
};

const Show = () => {
  const root = useRef();
  const get = useThree((x) => x.get);
  const P = useMemo(makePlane, []);
  const toss = useMemo(() => {
    P.fold(1);
    const geo = P.mesh.geometry.clone();
    P.fold(0);
    return { darts: makeDarts(geo), bits: makeBits(window.innerWidth < 760 ? 420 : 900) };
  }, [P]);
  const world = useMemo(() => {
    const moments = STOPS.map((stop, i) => {
      const make = PIECES[stop.id];
      if (!make) return null;
      const m = make();
      const F = frameOf(stop);
      const holder = group(m.g);
      holder.position.copy(F.c);
      holder.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(F.right, UP, F.n));
      holder.scale.setScalar(F.w);
      holder.visible = false;
      return { ...m, m, holder, F, i, t: 0, fade: 0 };
    }).filter(Boolean);
    const hoops = [0, 1, 2, 3, 4].map(hoop);
    hoops.forEach((h) => (h.visible = false));
    return { moments, hoops };
  }, []);

  const st = useRef({ t0: 0, pos: new THREE.Vector3(), q: new THREE.Quaternion(), vel: new THREE.Vector3(), yaw: 0, pitch: 0, bank: 0, roll: 0, took: -9, got: [], sx: 0, sy: 0, wake: 0, brush: 0, mark: null });
  const tmp = useMemo(() => Array.from({ length: 9 }, () => new THREE.Vector3()), []);
  const M = useMemo(() => new THREE.Matrix4(), []);
  const Q = useMemo(() => new THREE.Quaternion(), []);
  const hand = useMemo(() => ({ ray: new THREE.Raycaster(), wall: new THREE.Plane(), at: new THREE.Vector3(), wind: new THREE.Vector3(), xy: new THREE.Vector2() }), []);

  useEffect(() => {
    root.current.userData.live = "show";
    root.current.add(P.mesh, ...world.moments.map((m) => m.holder), ...world.hoops, toss.darts.root, toss.bits.mesh);
    // poke a moment and it plays again; poke the plane and it rolls
    world.moments.forEach((m) => (m.holder.userData.poke = () => (m.t = 0)));
    P.mesh.userData.poke = () => (st.current.took = performance.now() / 1000);
    P.mesh.visible = false;
    P.mesh.userData.live = true; // it hovers, so it never quite rests
  }, [P, world, toss]);

  // one pointer for everything: it aims the lamp, the torch and the plane
  useEffect(() => {
    let id = null;
    const set = (e) => {
      view.px = (e.clientX / window.innerWidth) * 2 - 1;
      view.py = 1 - (e.clientY / window.innerHeight) * 2;
      view.steerAt = performance.now();
    };
    const move = (e) => {
      view.touch = e.pointerType === "touch";
      if (!view.touch || id === e.pointerId) set(e);
    };
    const down = (e) => {
      if (e.pointerType !== "touch" || e.target.closest?.("button, a, textarea, .story, .tour-nav, .tour-sheet")) return;
      view.touch = true;
      id = e.pointerId;
      set(e);
    };
    const up = (e) => {
      if (id !== e.pointerId) return;
      id = null;
      view.px = view.py = 0;
      view.steerAt = -1e9;
    };
    const roll = () => {
      st.current.took = performance.now() / 1000;
      toss.bits.burst(view.plane.pos, 10, 0.9, 0.05);
    };
    const ray = new THREE.Raycaster();
    const throwAt = (e) => {
      const ex = useExperienceStore.getState();
      const tour = useTourStore.getState();
      if (!ex.isExperienceReady || ex.isInfoPanelOpen || tour.intro || tour.sentAt) return;
      if (view.free) return roll();
      const { camera, scene } = get();
      ray.setFromCamera(new THREE.Vector2((e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2), camera);
      const hit = ray.intersectObjects(scene.children, true).find((h) => {
        for (let o = h.object; o; o = o.parent) if (!o.visible) return false;
        return true;
      });
      if (!hit) return;
      let poke = null;
      let moving = false;
      for (let o = hit.object; o; o = o.parent) {
        poke ||= o.userData.poke;
        moving ||= o.userData.live === true;
      }
      const from = camera.localToWorld(new THREE.Vector3(view.px < 0 ? 0.7 : -0.7, -0.6, -0.9));
      const size = THREE.MathUtils.clamp(hit.distance * 0.011, 0.02, 0.07);
      const side = new THREE.Vector3(view.px < 0 ? -1 : 1, 0, 0).transformDirection(camera.matrixWorld);
      toss.darts.throw(from, hit.point, side, {
        bounce: !!poke || moving,
        onHit: () => {
          view.stir = performance.now();
          poke?.(hit.point);
          toss.bits.burst(hit.point.clone().addScaledVector(ray.ray.direction, -0.1), poke ? 22 : 9, poke ? 1.8 : 1.1, size);
        },
      });
    };
    const key = (e) => {
      if (e.target.closest?.("textarea, button, a")) return;
      if (e.key === " " && view.free) {
        e.preventDefault();
        roll();
      }
      if (e.key.toLowerCase() === "l") useTourStore.getState().toggleNight();
    };
    const tap = (e) => !e.target.closest?.("button, a, textarea, nav, article, .tour-sheet, .sheet-back, .info-panel") && throwAt(e);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    window.addEventListener("keydown", key);
    window.addEventListener("click", tap);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      window.removeEventListener("keydown", key);
      window.removeEventListener("click", tap);
    };
  }, [get, toss]);

  // the pose of the waiting plane at stop i
  const perch = (i, t, pos, q) => {
    const stop = STOPS[i];
    const F = frameOf(stop);
    const [x, y] = PERCH[stop.group || stop.id] || [-0.36, 0.33];
    pos.copy(F.c).addScaledVector(F.right, x * F.w).addScaledVector(UP, y * F.w + Math.sin(t * 1.3) * 0.012 * F.w).addScaledVector(F.n, 0.14 * F.w + (x * F.w) ** 2 / 30);
    const nose = tmp[7].copy(F.right).multiplyScalar(0.86).addScaledVector(UP, 0.2 + Math.sin(t * 0.9) * 0.06).addScaledVector(F.n, 0.34);
    const up = tmp[8].copy(F.n).multiplyScalar(0.75).addScaledVector(UP, 0.65);
    aim(nose, up, q);
    return 0.115 * F.w;
  };
  // how big the sheet can be at this distance and still fit the window
  const sheet = (d) => {
    const tall = 2 * d * Math.tan((25 * Math.PI) / 180);
    const side = document.documentElement.dataset.layout !== "stack";
    return Math.min((tall * (side ? 0.68 : 0.46)) / 1.4, tall * (window.innerWidth / window.innerHeight) * 0.8);
  };
  const aim = (nose, up, q) => {
    const z = tmp[4].copy(nose).normalize();
    const x = tmp[5].crossVectors(up, z).normalize();
    const y = tmp[6].crossVectors(z, x);
    q.setFromRotationMatrix(M.makeBasis(x, y, z));
  };

  useFrame((_, delta) => {
    const ex = useExperienceStore.getState();
    const tour = useTourStore.getState();
    const s = st.current;
    const now = performance.now() / 1000;
    const dt = Math.min(delta, 0.05);
    if (!ex.isExperienceReady) return;
    if (!s.t0) s.t0 = view.opened || CALM ? now - 60 : now; // after a rebuild there is no second opening
    view.opened = true;
    const T = now - s.t0;
    const mesh = P.mesh;
    view.focus = 0;
    if (tour.intro && (T > FOLD[1] + 0.2 || tour.index || tour.free)) useTourStore.setState({ intro: false });
    let busy = false;

    // ---- the opening: the page's own letter hands over to this one under the same lamp
    view.dawn = Math.min(1, 0.8 + T * 0.1);
    if (tour.index !== 0 && T < 3) view.dawn = 1;

    // ---- the paper moments
    view.spark.on *= 0.9;
    for (const m of world.moments) {
      const here = m.i === tour.index && !tour.free && tour.arrived && ex.isExperienceReady && !tour.sentAt;
      if (here) {
        m.t += dt;
        m.fade = 1;
        busy = m.m.run(m.t) || busy;
        if (m.m.hit) {
          const [x, y, z, n] = m.m.hit;
          m.m.hit = null;
          toss.bits.burst(tmp[1].copy(m.F.c).addScaledVector(m.F.right, x * m.F.w).addScaledVector(UP, y * m.F.w).addScaledVector(m.F.n, z * m.F.w), n, m.F.w * 0.75, m.F.w * 0.016, m.F.w * 0.12);
        }
        if (m.m.rockets) {
          for (const [x, up] of m.m.rockets) toss.bits.rocket(tmp[1].copy(m.F.c).addScaledVector(m.F.right, x * m.F.w).addScaledVector(UP, -0.3 * m.F.w).addScaledVector(m.F.n, 0.16 * m.F.w).clone(), up, m.F.w * 0.017);
          m.m.rockets = null;
        }
        if (m.m.spark) {
          view.spark.pos.copy(m.F.c).addScaledVector(m.F.right, m.m.spark[0] * m.F.w).addScaledVector(UP, m.m.spark[1] * m.F.w).addScaledVector(m.F.n, m.m.spark[2] * m.F.w);
          view.spark.on += ((m.m.glow || 0) - view.spark.on) * 0.4;
        }
      } else if (m.fade > 0) {
        // fold back down when you leave
        m.fade = Math.max(0, m.fade - dt * 3.2);
        busy = true;
        if (!m.fade) m.t = 0;
      }
      const k = here ? 1 : ease(m.fade);
      m.holder.visible = k > 0.01;
      m.holder.position.copy(m.F.c).addScaledVector(UP, (k - 1) * 0.5 * m.F.w);
    }

    // ---- the plane
    const spin = now - s.took < 0.9 ? ease((now - s.took) / 0.9) * Math.PI * 2 : 0;
    const g = view.glide;
    const prev = tmp[0].copy(s.pos);
    let size;
    if (!s.on) {
      s.on = true;
      s.pos.set(0, -9, 0);
    }
    if (tour.sentAt) {
      const all = (performance.now() - tour.sentAt) / 1000;
      const F = frameOf(STOPS[tour.index]);
      if (!s.wrote) {
        s.wrote = true;
        P.write(tour.note);
      }
      // your words, held up to the lens
      const ahead = tmp[4].subVectors(view.look, view.eye).normalize().clone();
      const from = tmp[1].copy(view.eye).addScaledVector(ahead, 2.6);
      if (all < SEND.fly) {
        s.held = from.clone();
        const k = Math.min(1, Math.max(0, (all - SEND.fold[0]) / (SEND.fold[1] - SEND.fold[0])));
        P.fold(all < 0.02 ? 1 : k > 0 ? k : Math.max(0, 1 - all / 0.7));
        s.pos.lerp(from, 1 - Math.exp(-dt * 6));
        const big = sheet(2.6);
        size = big + (0.35 - big) * ease(k);
        view.focus = 2.6;
        aim(tmp[3].copy(UP).addScaledVector(F.right, ease(k)).addScaledVector(ahead, ease(k) * 0.5), tmp[2].copy(ahead).negate(), Q);
        s.q.slerp(Q, 1 - Math.exp(-dt * 7));
        s.vel.set(0, 0, 1).applyQuaternion(s.q);
        mesh.quaternion.copy(s.q);
      } else {
      const u = all - SEND.fly;
      P.fold(1);
      from.copy(s.held || from);
      size = 0.35;
      const swing = tmp[2].copy(F.c).addScaledVector(F.n, 5.5).addScaledVector(F.right, -1.5);
      swing.y = 4.2;
      const e = ease(u / 4.4);
      s.pos.copy(from).multiplyScalar((1 - e) ** 2).addScaledVector(swing, 2 * e * (1 - e)).addScaledVector(MOON, e * e);
      s.pos.y += Math.sin(u * 3) * 0.12;
      size *= 1 - ease((u - 3.8) / 0.6) * 0.98;
      heading(prev, dt, 0.2);
      }
      busy = true;
    } else if (T < INTRO && tour.index === 0 && !tour.free) {
      const F = frameOf(STOPS[0]);
      const near = view.eye.distanceTo(view.look) * 0.66;
      const flat = tmp[1].copy(view.look).sub(view.eye).normalize().multiplyScalar(near).add(view.eye);
      const k = ease((T - FOLD[0]) / (FOLD[1] - FOLD[0]));
      P.fold(Math.min(1, Math.max(0, (T - FOLD[0]) / (FOLD[1] - FOLD[0]))));
      const end = tmp[2];
      size = 0.115 * F.w;
      perch(0, now, end, Q);
      const big = sheet(near);
      if (T < FOLD[1]) view.focus = near;
      const e = ease((T - FOLD[1] - 0.1) / (INTRO - FOLD[1] - 0.1));
      // sheet faces you, nose up; tips back as it folds, then goes
      const nose = tmp[3].copy(UP).addScaledVector(F.right, k * 1.0).addScaledVector(F.n, k * 0.35);
      aim(nose, F.n, s.q);
      s.q.slerp(Q, e);
      s.pos.copy(flat).lerp(end, e).addScaledVector(UP, Math.sin(e * Math.PI) * 0.35).addScaledVector(F.n, Math.sin(e * Math.PI) * 0.7);
      s.pos.y += Math.sin(now * 1.4) * 0.01;
      size = big + (size - big) * ease((T - FOLD[0]) / (INTRO - FOLD[0]));
      mesh.quaternion.copy(s.q);
      busy = true;
    } else if (tour.free) {
      P.fold(1);
      if (!s.flying) {
        s.flying = true;
        const F = frameOf(STOPS[tour.index]);
        s.yaw = Math.atan2(F.n.x + F.right.x * 0.8, F.n.z + F.right.z * 0.8);
        s.pitch = 0.1;
        s.pos.y = Math.max(s.pos.y, 1.8);
      }
      const steering = performance.now() - view.steerAt < 3000;
      const dead = (v) => Math.sign(v) * Math.max(0, Math.abs(v) - 0.08);
      s.sx += ((steering ? dead(view.px) : 0) - s.sx) * 0.09;
      s.sy += ((steering ? dead(view.py) : 0) - s.sy) * 0.09;
      let turn = -s.sx * 1.7;
      const r = Math.hypot(s.pos.x, s.pos.z);
      const dir = tmp[1].set(Math.sin(s.yaw), 0, Math.cos(s.yaw));
      const out = (dir.x * s.pos.x + dir.z * s.pos.z) / Math.max(r, 0.01);
      const side = Math.sign(dir.x * s.pos.z - dir.z * s.pos.x) || 1; // which way round the room we are going
      if (!steering) turn += side * (0.36 + (r - 6.2) * 0.25);
      // the wall leans the plane back into the room before it can touch
      if (r > FLY.rim && out > -0.25) turn += side * (r - FLY.rim) * 2.4 * (0.4 + Math.max(0, out));
      s.yaw += turn * dt;
      const wantY = steering ? s.sy * 0.85 : THREE.MathUtils.clamp((3.2 - s.pos.y) * 0.3, -0.3, 0.3);
      const edge = s.pos.y > FLY.high ? -0.5 : s.pos.y < FLY.low ? 0.5 : 0;
      s.pitch += ((edge || wantY) - s.pitch) * 0.07;
      dir.set(Math.sin(s.yaw) * Math.cos(s.pitch), Math.sin(s.pitch), Math.cos(s.yaw) * Math.cos(s.pitch));
      s.pos.addScaledVector(dir, FLY.speed * dt);
      const r1 = Math.hypot(s.pos.x, s.pos.z);
      if (r1 > 9.2) {
        s.pos.x *= 9.2 / r1;
        s.pos.z *= 9.2 / r1;
      }
      s.pos.y = THREE.MathUtils.clamp(s.pos.y, 1, 5.9);
      s.bank += (THREE.MathUtils.clamp(-turn * 0.55, -0.95, 0.95) - s.bank) * 0.08;
      const right = tmp[2].crossVectors(UP, dir).normalize();
      const up = tmp[3].crossVectors(dir, right).applyAxisAngle(dir, s.bank + spin);
      aim(dir, up, mesh.quaternion);
      s.q.copy(mesh.quaternion);
      view.plane.dir.copy(dir);
      size = 0.44;
      // a hoop dead ahead helps you through
      for (const [i, h] of world.hoops.entries()) {
        if (s.got[i]) continue;
        const to = tmp[4].subVectors(h.position, s.pos);
        const far = to.length();
        if (far > 3.2 || to.normalize().dot(dir) < 0.72) continue;
        const off = to.multiplyScalar(far).addScaledVector(dir, -to.dot(dir));
        s.pos.addScaledVector(off, Math.min(1, dt * 2.6));
      }
      // hoops
      world.hoops.forEach((h, i) => {
        h.visible = true;
        const hit = s.got[i];
        h.rotation.z = now * 0.3 + i;
        const k = hit ? Math.max(0, 1 - (now - hit) * 2.4) : 1;
        h.scale.setScalar(hit ? (k > 0 ? 1 + (1 - k) * 0.5 : 0.001) : 1);
        if (k <= 0) h.visible = false;
        if (!hit && h.position.distanceTo(s.pos) < 0.62) {
          s.got[i] = now;
          s.took = now;
          toss.bits.burst(h.position, 40, 2.4, 0.045, 1);
          const all = s.got.filter(Boolean).length;
          tour.setHoops(all);
          if (all === 5) for (let r = 0; r < 7; r++) toss.bits.rocket(tmp[5].copy(s.pos).addScaledVector(dir, 3 + r * 0.5).add(tmp[6].set(Math.sin(r * 2.4) * 1.6, -1.2, Math.cos(r * 2.4) * 1.6)).clone(), 3.4 + (r % 3) * 0.5, 0.05);
        }
      });
      busy = true;
    } else {
      P.fold(1);
      const a = tmp[1];
      const b = tmp[2];
      size = perch(tour.index, now, b, Q);
      if (g !== null) {
        // lead the camera: out from the old card, across in front of the lens, onto the new one
        if (!s.gliding) {
          s.gliding = true;
          s.from = s.pos.clone();
          s.size0 = s.size || size;
        }
        const e = ease(Math.min(1, g * 1.04));
        const F = frameOf(STOPS[tour.index]);
        const far = s.from.distanceTo(b);
        const ahead = tmp[3].subVectors(view.look, view.eye).normalize();
        a.copy(view.eye).addScaledVector(ahead, Math.min(3, 1.4 + far * 0.2)).addScaledVector(UP, 0.1);
        const mid = Math.min(1, far / 4);
        const w0 = (1 - e) ** 2, w1 = 2.6 * e * (1 - e) * mid, w2 = e * e + 2 * e * (1 - e) * (1 - mid);
        s.pos.copy(s.from).multiplyScalar(w0).addScaledVector(a, w1).addScaledVector(b, w2).multiplyScalar(1 / (w0 + w1 + w2));
        s.pos.addScaledVector(F.n, Math.sin(e * Math.PI) * 0.15);
        size = s.size0 + (size - s.size0) * e;
        heading(prev, dt, 0.25);
        s.q.slerp(Q, ease((e - 0.82) / 0.18) * 0.4);
        mesh.quaternion.copy(s.q);
        busy = true;
      } else {
        s.gliding = false;
        const far = s.pos.distanceTo(b);
        s.pos.lerp(b, 1 - Math.exp(-dt * 7));
        s.q.slerp(Q, 1 - Math.exp(-dt * 7));
        mesh.quaternion.copy(s.q);
        busy ||= far > 0.03;
      }
    }
    if (!tour.free && s.flying) {
      s.flying = false;
      world.hoops.forEach((h) => (h.visible = false));
      if (s.got.filter(Boolean).length === 5) {
        s.got = [];
        tour.setHoops(0);
      }
    }
    if (spin && !tour.free) {
      mesh.rotateZ(spin);
      busy = true;
    }
    // the plane sheds a scrap or two in its wake
    const going = tmp[3].subVectors(s.pos, prev).length() / Math.max(dt, 0.008);
    s.wake += dt;
    if (T > INTRO && s.wake > 0.05 && going > 2 && going < 60) {
      s.wake = 0;
      toss.bits.burst(s.pos, 1, 0.25, 0.026, 0.05, { life: 1.3 });
    }
    // a quick stroke of the pointer brushes scraps off the wall and sweeps up any in the air
    const { camera } = get();
    if (!tour.free && !tour.sentAt && !tour.intro && g === null && !ex.isInfoPanelOpen && performance.now() - view.steerAt < 120) {
      const F = frameOf(STOPS[tour.index]);
      hand.ray.setFromCamera(hand.xy.set(view.px, view.py), camera);
      hand.wall.setFromNormalAndCoplanarPoint(F.n, F.c);
      if (hand.ray.ray.intersectPlane(hand.wall, hand.at)) {
        if (s.mark) {
          hand.wind.subVectors(hand.at, s.mark).divideScalar(Math.max(dt, 0.008)).clampLength(0, F.w * 2.2);
          const fast = hand.wind.length() / F.w;
          toss.bits.sweep(hand.ray.ray, hand.wind, F.w * 0.09, dt);
          s.brush += fast > 0.9 ? dt * fast * 34 : 0;
          const n = Math.min(4, Math.floor(s.brush));
          s.brush -= n;
          if (n) toss.bits.burst(hand.at.clone().addScaledVector(F.n, 0.05 * F.w), n, F.w * 0.16, F.w * 0.0095, F.w * 0.03, { along: hand.wind.multiplyScalar(0.45), life: 1.7 });
        }
        s.mark = (s.mark || new THREE.Vector3()).copy(hand.at);
      }
    } else s.mark = null;
    if (toss.darts.update(dt)) busy = true;
    if (toss.bits.update(dt)) busy = true;
    if (performance.now() - view.stir < 1800) busy = true;
    if (tour.sentAt && s.wrote && size < 0.05 && !s.poof) {
      s.poof = true;
      toss.bits.burst(MOON, 50, 3.2, 0.1, 0.4);
    }
    if (!tour.sentAt) s.poof = false;
    s.size = size;
    mesh.visible = true;
    mesh.position.copy(s.pos);
    mesh.scale.setScalar(size);
    view.plane.pos.copy(s.pos);
    view.sending = !!tour.sentAt && performance.now() - tour.sentAt > SEND.fly * 1000;
    if (tour.sentAt && performance.now() - tour.sentAt > SEND.end * 1000) {
      s.wrote = false;
      P.write(null);
      tour.landNote();
    }
    view.busy = busy;

    // point the nose where the plane is going, and lean into the turn
    function heading(before, d, k) {
      const vel = tmp[3].subVectors(s.pos, before);
      if (vel.length() > 0.002) {
        const was = Math.atan2(s.vel.x, s.vel.z);
        s.vel.lerp(vel.normalize(), k);
        let dy = Math.atan2(s.vel.x, s.vel.z) - was;
        if (dy > Math.PI) dy -= 2 * Math.PI;
        if (dy < -Math.PI) dy += 2 * Math.PI;
        s.bank += (THREE.MathUtils.clamp((-dy / Math.max(d, 0.008)) * 0.4, -1, 1) - s.bank) * 0.12;
        const up = tmp[2].copy(UP).applyAxisAngle(tmp[1].copy(s.vel).normalize(), s.bank);
        aim(s.vel, up, Q2.current);
        s.q.slerp(Q2.current, 0.3);
      }
      mesh.quaternion.copy(s.q);
    }
  });
  const Q2 = useRef(new THREE.Quaternion());

  return <group ref={root} />;
};

export default Show;
