import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { SECTIONS, STOPS } from "../../content/tour";
import { WALLS } from "../../content/walls";
import { useTourStore } from "../../store/useTourStore";
import { useExperienceStore } from "../../store/useExperienceStore";
import { frameOf, view } from "../realism/view";
import { ease } from "../show/cut";
import { makeWall } from "./walls";

// Puts the words of content/walls.js on their walls. They stand up as the lamp reaches them and
// stay up after that, so walking back never makes you wait.

const CALM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const UP = new THREE.Vector3(0, 1, 0);
const OUT = 0.09; // from a stop's focus to the face of its wall, in room units

const WallWords = () => {
  const root = useRef();
  const walls = useMemo(
    () =>
      SECTIONS.filter((s) => WALLS[s.group || s.id]).flatMap((s) => {
        const key = s.group || s.id;
        const spec = WALLS[key];
        const put = (what, focus, out) => {
          const F = frameOf({ focus: { h: 1, ...focus } });
          const wall = makeWall(what, focus.flat ? 0 : F.w / 27);
          const { g } = wall;
          g.position.copy(F.c).addScaledVector(F.n, out);
          g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(F.right, UP, F.n));
          g.scale.setScalar(F.w);
          g.visible = false;
          return { ...wall, key, card: !!what.card, home: g.position.y, face: g.quaternion.clone(), up: 1 };
        };
        const all = [put(spec, spec.frame || s.focus, spec.frame ? 0 : OUT)];
        if (spec.strip) all.push(put(spec.strip, spec.strip, 0.012));
        return all;
      }),
    [],
  );
  useEffect(() => {
    const at = root.current;
    at.add(...walls.map((w) => w.g));
    return () => at.remove(...walls.map((w) => w.g));
  }, [walls]);

  useFrame((_, delta) => {
    const tour = useTourStore.getState();
    const ready = useExperienceStore.getState().isExperienceReady;
    const stop = STOPS[tour.index];
    const key = stop.group || stop.id;
    const dt = Math.min(delta, 0.05);
    let busy = false;
    for (const w of walls) {
      const here = w.key === key && ready && !tour.intro && (tour.arrived || view.glide > 0.55);
      if (here || w.rising() || tour.free) w.tick(dt, CALM || tour.free);
      // one wall speaks at a time: the others fold their letters down as you leave
      w.up = w.card || here || tour.free || w.key === key ? Math.min(1, w.up + dt * 3) : Math.max(0, w.up - dt * 2.4);
      let show = w.begun() && (tour.free || w.g.position.distanceTo(view.look) < 11);
      if (w.card) {
        // printed on the card, so it goes where the card goes
        const m = view.cards[w.key];
        const off = m ? m.position.y - m.userData.home : -9;
        show &&= off > -1.6;
        w.g.position.y = w.home + off;
        w.g.quaternion.copy(w.face);
        if (m) w.g.rotateZ(m.rotation.z);
      }
      w.g.visible = show;
      if (!show) continue;
      const row = stop.group && w.key === key ? STOPS.filter((s) => s.group === key).indexOf(stop) : -1;
      busy = w.run(ease(w.up), row, dt) || busy;
    }
    view.words = busy;
  });
  return <group ref={root} userData={{ live: "show" }} />;
};

export default WallWords;
