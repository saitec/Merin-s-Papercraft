import * as THREE from "three";
import { C, card } from "./cut";

// Things you throw. A pool of small coloured planes that fly from the lens to wherever you clicked
// and stick in the wall nose first, and a pool of paper bits that burst and flutter down.

const COLS = [C.gold, C.red, C.teal, C.pink, C.sky, C.orange];
const Z = new THREE.Vector3(0, 0, 1);

export const makeDarts = (geometry, count = 24) => {
  const root = new THREE.Group();
  root.userData.live = "show";
  const darts = Array.from({ length: count }, (_, i) => {
    const mesh = new THREE.Mesh(geometry, card(COLS[i % COLS.length], { side: THREE.DoubleSide }));
    mesh.visible = false;
    mesh.userData.noShade = true;
    mesh.raycast = () => {};
    root.add(mesh);
    return { mesh, t: -1, from: new THREE.Vector3(), to: new THREE.Vector3(), dir: new THREE.Vector3(), q: new THREE.Quaternion(), v: new THREE.Vector3() };
  });
  let next = 0;
  const X = new THREE.Vector3();
  const Q = new THREE.Quaternion();
  return {
    root,
    // side: which way it leans when it sticks, so you see its wings and not just its tail
    throw(from, to, side, { bounce = false, onHit } = {}) {
      const d = darts[next++ % count];
      const far = from.distanceTo(to);
      d.dir.subVectors(to, from).normalize();
      d.size = THREE.MathUtils.clamp(far * 0.1, 0.16, 0.6);
      const aim = d.dir.clone().multiplyScalar(0.62).addScaledVector(side, 0.6).setY(d.dir.y * 0.62 + 0.55).normalize();
      const across = new THREE.Vector3().crossVectors(d.dir.clone().negate(), aim).normalize();
      d.stuck = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(across, new THREE.Vector3().crossVectors(aim, across), aim));
      d.to.copy(to).addScaledVector(aim, -0.6 * d.size).addScaledVector(d.dir, -0.05 * d.size);
      d.from.copy(from);
      d.dur = 0.32 + far * 0.022;
      d.q.setFromUnitVectors(Z, d.dir);
      Object.assign(d, { t: 0, bounce, onHit, hit: false });
      d.mesh.scale.setScalar(d.size);
      d.mesh.visible = true;
    },
    // returns true while anything is in the air or still quivering
    update(dt) {
      let busy = false;
      for (const d of darts) {
        if (d.t < 0) continue;
        d.t += dt;
        const k = d.t / d.dur;
        if (k < 1) {
          busy = true;
          d.mesh.position.lerpVectors(d.from, d.to, k);
          d.mesh.position.y += Math.sin(k * Math.PI) * 0.16;
          d.mesh.quaternion.copy(d.q).slerp(d.stuck, k * k).multiply(Q.setFromAxisAngle(Z, (1 - k) * 6.28));
          continue;
        }
        if (!d.hit) {
          d.hit = true;
          d.onHit?.();
          d.v.copy(d.dir).multiplyScalar(-1.2).setY(1.6);
        }
        const a = d.t - d.dur;
        if (d.bounce) {
          // knocked back: tumble down and out of sight
          busy = true;
          d.v.y -= 7 * dt;
          d.mesh.position.addScaledVector(d.v, dt);
          d.mesh.rotateX(dt * 9);
          d.mesh.rotateZ(dt * 5);
          if (a > 1.6) {
            d.mesh.visible = false;
            d.t = -1;
          }
        } else if (a < 1.2) {
          // stuck fast, tail still shaking
          busy = true;
          d.mesh.position.copy(d.to);
          X.set(1, 0, 0);
          d.mesh.quaternion.copy(d.stuck).multiply(Q.setFromAxisAngle(X, Math.sin(a * 42) * 0.28 * Math.exp(-a * 5)));
        }
      }
      return busy;
    },
  };
};

// One pool of paper scraps for the whole room. Anything can burst into it: a hit, a paper moment,
// the plane's wake, the pointer brushing the wall. A burst only takes scraps that are free, so too
// many at once just thins the paper. Some scraps carry a charge and pop into smaller ones, and
// rockets climb, die at the top and become a burst. When nothing is in the air it all sleeps.
export const makeBits = (count = 150) => {
  const mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 0.62), card("#fffffe", { side: THREE.DoubleSide }), count);
  mesh.frustumCulled = false;
  mesh.visible = false;
  mesh.userData.live = true;
  mesh.raycast = () => {};
  const hues = [...COLS, C.cream].map((c) => new THREE.Color(c));
  const bits = Array.from({ length: count }, (_, i) => {
    mesh.setColorAt(i, hues[i % hues.length]);
    return { t: 9, life: 0, pop: 0, p: new THREE.Vector3(), v: new THREE.Vector3(), a: new THREE.Vector3(), s: 0.05 };
  });
  const rockets = [];
  const o = new THREE.Object3D();
  const R = () => Math.random() - 0.5;
  const V = new THREE.Vector3();
  let next = 0;
  let alive = false;
  const none = new THREE.Vector3();
  const api = {
    mesh,
    rockets,
    burst(at, n = 14, speed = 1.6, size = 0.05, spread = 0, { along = none, pop = 0, round = false, life = 3 } = {}) {
      for (let look = 0; n > 0 && look < count; look++) {
        const b = bits[next++ % count];
        if (b.t < b.life) continue; // still in the air: leave it be
        n--;
        b.t = -Math.random() * 0.05;
        b.life = life * (0.75 + Math.random() * 0.35);
        b.p.copy(at).add(V.set(R(), R(), R()).multiplyScalar(spread));
        b.v.set(R(), round ? R() : Math.random() * 0.8 + 0.1, R()).normalize().multiplyScalar(speed * (round ? 0.8 + Math.random() * 0.3 : 0.5 + Math.random())).add(along);
        b.a.set(Math.random() * 9, Math.random() * 9, Math.random() * 6);
        b.s = size * (0.7 + Math.random() * 0.8);
        b.pop = Math.random() < pop ? 0.5 + Math.random() * 0.45 : 0;
        alive = true;
      }
    },
    // a paper rocket: up from `at`, bursts where it runs out of climb
    rocket(at, up, size) {
      rockets.push({ p: at.clone(), v: new THREE.Vector3(R() * 0.5, up, R() * 0.5), size, trail: 0 });
      alive = true;
    },
    // the pointer brushes past: scraps near the ray are swept along with it
    sweep(ray, wind, radius, dt) {
      if (!alive) return;
      for (const b of bits) {
        if (b.t >= b.life) continue;
        const d = ray.distanceToPoint(b.p);
        if (d < radius) b.v.addScaledVector(wind, (1 - d / radius) * Math.min(1, dt * 9));
      }
    },
    update(dt) {
      if (!alive) return false;
      alive = rockets.length > 0;
      for (let i = rockets.length; i--; ) {
        const r = rockets[i];
        r.v.y -= 3.4 * dt;
        r.p.addScaledVector(r.v, dt);
        r.trail += dt;
        if (r.trail > 0.035) {
          r.trail = 0;
          api.burst(r.p, 1, 0.15, r.size * 0.6, 0.02, { life: 0.8 });
        }
        if (r.v.y < 0.35) {
          rockets.splice(i, 1);
          api.burst(r.p, 100, r.size * 44, r.size, 0.05, { round: true, pop: 0.16 });
        }
      }
      bits.forEach((b, i) => {
        b.t += dt;
        const on = b.t < b.life;
        alive ||= on;
        if (on) {
          if (b.pop && b.t > b.pop) {
            b.pop = 0;
            api.burst(b.p, 5, b.s * 22, b.s * 0.55, 0, { round: true, life: 1.4, along: V.copy(b.v).multiplyScalar(0.3).clone() });
          }
          b.v.multiplyScalar(Math.exp(-dt * 2.4));
          b.v.y -= 2.2 * dt;
          b.p.addScaledVector(b.v, dt);
          b.p.x += Math.sin(b.t * 5 + i) * 0.12 * dt;
          o.position.copy(b.p);
          o.rotation.set(b.a.x + b.t * b.a.x * 0.6, b.a.y + b.t * 3, b.a.z);
        }
        o.scale.setScalar(on ? b.s * Math.min(1, (b.life - b.t) * 1.6) : 0);
        o.updateMatrix();
        mesh.setMatrixAt(i, o.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
      mesh.visible = alive;
      return alive;
    },
  };
  return api;
};
