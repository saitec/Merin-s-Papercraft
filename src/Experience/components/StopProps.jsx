import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { STOPS } from "../../content/tour";
import { useTourStore } from "../../store/useTourStore";

// Paper "tickets" that hinge up off the wall beside whatever the camera is looking at: one
// round cut-paper badge per company logo (public/logos, the brands' own marks), each with a
// cream rim, a printed face and a soft offset shadow. They fold up on a spring when the camera
// lands, and lie flat again when it leaves, like the rest of the room.

const UP = new THREE.Vector3(0, 1, 0);
const loader = new THREE.TextureLoader();
const cache = new Map();
const logoTex = (k) => {
  if (!cache.has(k)) {
    const t = loader.load(`./logos/${k}.webp`);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    cache.set(k, t);
  }
  return cache.get(k);
};

const Badge = ({ k, r, pos, quat, delay, on }) => {
  const hinge = useRef();
  const st = useRef({ a: -Math.PI / 2, v: 0, t: 0, y: 0, vy: 0, to: 0 });
  const face = useRef();
  const [aspect, setAspect] = useState(1);
  const tex = useMemo(() => logoTex(k), [k]);
  useEffect(() => {
    const fit = () => tex.image && setAspect(tex.image.width / tex.image.height);
    fit();
    const id = setInterval(() => {
      if (tex.image) {
        fit();
        clearInterval(id);
      }
    }, 200);
    return () => clearInterval(id);
  }, [tex]);

  useFrame((_, dt) => {
    const s = st.current;
    const h = hinge.current;
    if (!h) return;
    s.t = on ? s.t + dt : 0;
    const target = on && s.t > delay ? 0 : -Math.PI / 2;
    // a springy hinge: quick rise, a little overshoot, settles; closes softly
    const k1 = on ? 90 : 40;
    const c1 = on ? 7 : 12;
    const step = Math.min(dt, 0.033);
    s.v += (-(s.a - target) * k1 - s.v * c1) * step;
    s.a += s.v * step;
    h.rotation.x = s.a;
    // hit it with a plane and it spins
    s.vy += ((s.to - s.y) * 30 - s.vy * 4.5) * step;
    s.y += s.vy * step;
    face.current.rotation.y = s.y;
    h.visible = s.a > -Math.PI / 2 + 0.02;
  });

  const w = aspect >= 1 ? r * 1.3 : r * 1.3 * aspect;
  const hgt = aspect >= 1 ? (r * 1.3) / aspect : r * 1.3;
  return (
    <group position={pos} quaternion={quat}>
      {/* the hinge is at the badge's bottom edge */}
      <group ref={hinge} position={[0, -r, 0]} visible={false} userData={{ live: "show", poke: () => (st.current.to += Math.PI * 4) }}>
        <group ref={face} position={[0, r, 0]}>
          {/* paper thickness */}
          <mesh rotation={[Math.PI / 2, 0, 0]} renderOrder={41}>
            <cylinderGeometry args={[r, r, 0.035, 48]} />
            <meshBasicMaterial color="#d9cbb0" />
          </mesh>
          {/* cream face */}
          <mesh position={[0, 0, 0.019]} renderOrder={42}>
            <circleGeometry args={[r, 48]} />
            <meshBasicMaterial color="#f0e7d3" />
          </mesh>
          {/* inner ring */}
          <mesh position={[0, 0, 0.02]} renderOrder={43}>
            <ringGeometry args={[r * 0.88, r * 0.93, 48]} />
            <meshBasicMaterial color="#d8c9a6" />
          </mesh>
          {/* the logo, printed on */}
          <mesh position={[0, 0, 0.022]} renderOrder={44}>
            <planeGeometry args={[w, hgt]} />
            <meshBasicMaterial map={tex} transparent depthWrite={false} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

const StopProps = () => {
  const index = useTourStore((s) => s.index);
  const arrived = useTourStore((s) => s.arrived);
  const free = useTourStore((s) => s.free);
  // on a phone the stage is short: pin the badges onto the card's top corner instead of above it
  const narrow = useThree((s) => s.size.width < 600 && s.size.height > s.size.width);

  const sets = useMemo(
    () =>
      STOPS.map((stop) => {
        const logos = stop.logos || [];
        if (!logos.length) return [];
        const { c, w, h } = stop.focus;
        const n = stop.focus.n ? new THREE.Vector3(...stop.focus.n).normalize() : new THREE.Vector3(-c[0], 0, -c[2]).normalize();
        const right = new THREE.Vector3().crossVectors(n.clone().negate(), UP).normalize();
        const m = new THREE.Matrix4().makeBasis(right, UP, n);
        const quat = new THREE.Quaternion().setFromRotationMatrix(m);
        const r = THREE.MathUtils.clamp(w * 0.075, 0.16, 0.42);
        return logos.map((k, i) => {
          const x = w * 0.5 - r * (narrow ? 1.6 : 1.15) - i * r * 2.25;
          const pos = new THREE.Vector3(...c)
            .addScaledVector(right, x)
            .addScaledVector(UP, narrow ? h * 0.5 + r * 0.85 : h * 0.5 + r * 0.5)
            .addScaledVector(n, 0.16 + (x * x) / 26); // the wall curves round, so the outer ones stand further off it
          return { k, r, pos, quat, i };
        });
      }),
    [narrow],
  );

  // a card's badges stay up while you step through its lines (stops that share a group)
  const from = useTourStore((s) => s.from);
  const here = (si) => index === si || (!!STOPS[si].group && STOPS[si].group === STOPS[index].group);
  return (
    <group>
      {STOPS.map((stop, si) =>
        sets[si].map((b) => (
          <Badge key={`${stop.id}-${b.k}`} {...b} delay={0.45 + b.i * 0.16} on={!free && here(si) && (arrived || (!!stop.group && STOPS[from]?.group === stop.group))} />
        )),
      )}
    </group>
  );
};

export default StopProps;
