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

const shadowTex = (() => {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  const r = g.createRadialGradient(64, 64, 20, 64, 64, 62);
  r.addColorStop(0, "rgba(40,20,8,0.55)");
  r.addColorStop(1, "rgba(40,20,8,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
})();

const Badge = ({ k, r, pos, quat, delay, on }) => {
  const hinge = useRef();
  const st = useRef({ a: -Math.PI / 2, v: 0, t: 0 });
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
    h.visible = s.a > -Math.PI / 2 + 0.02;
  });

  const w = aspect >= 1 ? r * 1.3 : r * 1.3 * aspect;
  const hgt = aspect >= 1 ? (r * 1.3) / aspect : r * 1.3;
  return (
    <group position={pos} quaternion={quat}>
      {/* the hinge is at the badge's bottom edge */}
      <group ref={hinge} position={[0, -r, 0]} visible={false}>
        <group position={[0, r, 0]}>
          {/* soft shadow sliding off the wall */}
          <mesh position={[r * 0.12, -r * 0.18, -0.02]} renderOrder={40}>
            <planeGeometry args={[r * 2.7, r * 2.7]} />
            <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
          </mesh>
          {/* paper thickness */}
          <mesh rotation={[Math.PI / 2, 0, 0]} renderOrder={41}>
            <cylinderGeometry args={[r, r, 0.035, 48]} />
            <meshBasicMaterial color="#d9cbb0" />
          </mesh>
          {/* cream face */}
          <mesh position={[0, 0, 0.019]} renderOrder={42}>
            <circleGeometry args={[r, 48]} />
            <meshBasicMaterial color="#fbf6ea" />
          </mesh>
          {/* inner ring */}
          <mesh position={[0, 0, 0.02]} renderOrder={43}>
            <ringGeometry args={[r * 0.88, r * 0.93, 48]} />
            <meshBasicMaterial color="#e8dcc0" />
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

// A highlighter stroke printed onto the wall card itself, over the line the story is about.
// It draws across from the left when the camera lands and lifts away when you move on.
const strokeTex = (() => {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 64;
  const g = c.getContext("2d");
  // white is "no change" under the multiply blend, so the stroke sits on white paper
  g.fillStyle = "#fff";
  g.fillRect(0, 0, 512, 64);
  g.fillStyle = "rgb(255, 220, 90)";
  // a marker stroke: slightly uneven top and bottom, rounded ends
  g.beginPath();
  g.moveTo(10, 14);
  for (let x = 10; x <= 502; x += 24) g.lineTo(x, 9 + Math.sin(x * 0.05) * 3);
  g.quadraticCurveTo(512, 32, 500, 56);
  for (let x = 500; x >= 10; x -= 24) g.lineTo(x, 55 + Math.sin(x * 0.07 + 1) * 3);
  g.quadraticCurveTo(0, 32, 10, 14);
  g.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
})();

const Stroke = ({ stop, on }) => {
  const ref = useRef();
  const mat = useRef();
  const st = useRef({ k: 0, t: 0 });
  const { c, n: nn } = stop.focus;
  const [u0, u1, v, h] = stop.mark;
  const geo = useMemo(() => {
    const n = new THREE.Vector3(...nn).normalize();
    const right = new THREE.Vector3().crossVectors(n.clone().negate(), UP).normalize();
    const m = new THREE.Matrix4().makeBasis(right, UP, n);
    const pos = new THREE.Vector3(...c).addScaledVector(right, u0).addScaledVector(UP, v).addScaledVector(n, 0.012);
    return { pos, quat: new THREE.Quaternion().setFromRotationMatrix(m), w: u1 - u0 };
  }, [c, nn, u0, u1, v]);

  useFrame((_, dt) => {
    const s = st.current;
    s.t = on ? s.t + dt : 0;
    const target = on && s.t > 0.35 ? 1 : 0;
    s.k += (target - s.k) * (1 - Math.exp(-dt / (on ? 0.16 : 0.08)));
    if (ref.current) {
      ref.current.scale.x = Math.max(0.0001, s.k);
      ref.current.visible = s.k > 0.002;
    }
  });

  return (
    <group position={geo.pos} quaternion={geo.quat}>
      <group ref={ref} visible={false}>
        <mesh position={[geo.w / 2, 0, 0]} renderOrder={39}>
          <planeGeometry args={[geo.w, h]} />
          {/* multiplied onto the card, like real highlighter ink: the paper turns yellow, the
              printed letters stay dark */}
          <meshBasicMaterial
            ref={mat}
            map={strokeTex}
            depthWrite={false}
            blending={THREE.CustomBlending}
            blendEquation={THREE.AddEquation}
            blendSrc={THREE.DstColorFactor}
            blendDst={THREE.ZeroFactor}
          />
        </mesh>
      </group>
    </group>
  );
};

const StopProps = () => {
  const index = useTourStore((s) => s.index);
  const arrived = useTourStore((s) => s.arrived);
  const free = useTourStore((s) => s.free);
  const on = arrived && !free;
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
          const pos = new THREE.Vector3(...c)
            .addScaledVector(right, w * 0.5 - r * (narrow ? 1.6 : 1.15) - i * r * 2.25)
            .addScaledVector(UP, narrow ? h * 0.5 + r * 0.3 : h * 0.5 + r * 0.5)
            .addScaledVector(n, 0.16);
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
      {STOPS.map((stop, si) => (stop.mark ? <Stroke key={`${stop.id}-mark`} stop={stop} on={on && index === si} /> : null))}
    </group>
  );
};

export default StopProps;
