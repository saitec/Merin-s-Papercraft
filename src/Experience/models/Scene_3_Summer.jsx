import { useCard, useRoomPart } from "../utils/assets";
import { PARTS } from "../parts";
import { useEffect, useRef } from "react";
import { useCurveProgressStore } from "../../store/useCurveProgressStore";
import { useTourStore } from "../../store/useTourStore";
import { view } from "../realism/view";
import { STOPS } from "../../content/tour";
import gsap from "gsap";
import { AnimateMesh } from "../components/AnimateMesh";

const HIDE = 2.2;
const SUMMER = [0.43, 0.83];
const N_IDS = ["loop", "puma", "ai", "client"];

export default function Model(props) {
  const { nodes, maps } = useRoomPart("summer", PARTS.summer);

  const texture_1 = useCard(maps[0]);
  const texture_2 = useCard(maps[1]);
  const texture_3 = useCard(maps[2]);
  const texture_4 = useCard(maps[3]);

  // the job cards hide under the sand and spring up when the camera reaches the summer wall
  const cards = useRef({});
  const N = {
    ai: nodes.Scene_3_Summer_2_Figma_Sign_Summer_3_2,
    client: nodes.Scene_3_Summer_2_Psychiatrist_Sign_Summer_3_2,
    puma: nodes.Scene_3_Summer_2_Blender_Sign_Summer_3_2,
    loop: nodes.Scene_3_Summer_4_Starbucks_Sign_Summer_3_2,
  };
  useEffect(() => {
    const all = Object.entries(cards.current);
    const was = {};
    const check = () => {
      const p = useCurveProgressStore.getState().scrollProgress;
      const { free, index } = useTourStore.getState();
      const here = STOPS[index].group || STOPS[index].id;
      const up = (p > SUMMER[0] && p < SUMMER[1]) || free;
      all.forEach(([key, m], i) => {
        // the card you are reading stands tall; its neighbours crouch, so they never cover it
        const low = !up ? HIDE : free || key === here || !N_IDS.includes(here) ? 0 : 0.75;
        if (was[key] === low) return;
        const rise = low < (was[key] ?? HIDE);
        was[key] = low;
        gsap.killTweensOf([m.position, m.rotation]);
        gsap.to(m.position, { y: m.userData.home - low, ...(rise ? { duration: 0.75, delay: i * 0.05, ease: "back.out(2)" } : { duration: 0.4, ease: "power2.inOut" }) });
        if (rise) gsap.fromTo(m.rotation, { z: (i % 2 ? -1 : 1) * 0.09 }, { z: 0, duration: 1.1, delay: i * 0.05 + 0.2, ease: "elastic.out(1, 0.35)" });
      });
    };
    view.cards = cards.current; // the print on each card rides along with it (words/WallWords.jsx)
    check();
    const off = [useCurveProgressStore.subscribe(check), useTourStore.subscribe(check)];
    return () => {
      off.forEach((f) => f());
      all.forEach(([, m]) => gsap.killTweensOf([m.position, m.rotation]));
      view.cards = {};
    };
  }, []);

  return (
    <group {...props} dispose={null}>
      <mesh
        geometry={nodes.Scene_3_Summer_1.geometry}
        material={texture_1}
        position={nodes.Scene_3_Summer_1.position}
      />

      <mesh
        geometry={nodes.Scene_3_Summer_Shanghai.geometry}
        material={texture_1}
        position={nodes.Scene_3_Summer_Shanghai.position}
      />

      <mesh
        geometry={nodes.Scene_3_Summer_Austin.geometry}
        material={texture_1}
        position={nodes.Scene_3_Summer_Austin.position}
      />

      <mesh
        geometry={nodes.Scene_3_Summer_1_Cali.geometry}
        material={texture_1}
        position={nodes.Scene_3_Summer_1_Cali.position}
      />

      <mesh
        geometry={nodes.Scene_3_Summer_1_Boston.geometry}
        material={texture_1}
        position={nodes.Scene_3_Summer_1_Boston.position}
      />

      <mesh
        geometry={nodes.Scene_3_Summer_2.geometry}
        material={texture_2}
        position={nodes.Scene_3_Summer_2.position}
      />




      <AnimateMesh
        axis={"y"}
        amplitude={0.1}
        speed={2.3}
        property={"scale"}
        position={nodes.Scene_3_Summer_2_seaweed.position}
        base={1.1}
        offset={2.36}
      >
        <mesh
          geometry={nodes.Scene_3_Summer_2_seaweed.geometry}
          material={texture_2}
        />
      </AnimateMesh>

      <AnimateMesh
        axis={"y"}
        amplitude={0.3}
        speed={2.5}
        property={"scale"}
        position={nodes.Scene_3_Summer_2001_seaweed.position}
        base={1.1}
        offset={2.36}
      >
        <mesh
          geometry={nodes.Scene_3_Summer_2001_seaweed.geometry}
          material={texture_2}
        />
      </AnimateMesh>

      <AnimateMesh
        axis={"y"}
        amplitude={0.1}
        speed={2.3}
        property={"scale"}
        position={nodes.Scene_3_Summer_2002_seaweed.position}
        base={1.1}
        offset={0.73}
      >
        <mesh
          geometry={nodes.Scene_3_Summer_2002_seaweed.geometry}
          material={texture_2}
        />
      </AnimateMesh>

      <AnimateMesh
        axis={"y"}
        amplitude={0.1}
        speed={2.3}
        property={"scale"}
        position={nodes.Scene_3_Summer_2003_seaweed.position}
        base={1.1}
        offset={2.36}
      >
        <mesh
          geometry={nodes.Scene_3_Summer_2003_seaweed.geometry}
          material={texture_2}
        />
      </AnimateMesh>

      <mesh
        geometry={nodes.Scene_3_Summer_2001_fish.geometry}
        material={texture_2}
        position={nodes.Scene_3_Summer_2001_fish.position}
      />
      <mesh
        geometry={nodes.Scene_3_Summer_2001_fish_two.geometry}
        material={texture_2}
        position={nodes.Scene_3_Summer_2001_fish_two.position}
      />
      <mesh
        geometry={nodes.Scene_3_Summer_2001_starfish.geometry}
        material={texture_2}
        position={nodes.Scene_3_Summer_2001_starfish.position}
      />
      <mesh
        geometry={nodes.Scene_3_Summer_2001_seahorse.geometry}
        material={texture_2}
        position={nodes.Scene_3_Summer_2001_seahorse.position}
      />

      <mesh
        geometry={nodes.Scene_3_Summer_3.geometry}
        material={texture_3}
        position={nodes.Scene_3_Summer_3.position}
      />


      <AnimateMesh
        axis={"y"}
        amplitude={0.05}
        speed={5}
        property={"scale"}
        position={nodes.Scene_3_Summer_4_Bike_Sign_Summer_3_2_Crab.position}
        base={1.1}
        offset={2.36}
      >
        <mesh
          geometry={nodes.Scene_3_Summer_4_Bike_Sign_Summer_3_2_Crab.geometry}
          material={texture_4}
        />
      </AnimateMesh>
      <mesh
        geometry={
          nodes.Scene_3_Summer_4_Bike_Sign_Summer_3_2_Dragonair.geometry
        }
        material={texture_4}
        position={
          nodes.Scene_3_Summer_4_Bike_Sign_Summer_3_2_Dragonair.position
        }
      />
      <mesh
        geometry={
          nodes.Scene_3_Summer_4_Bike_Sign_Summer_3_2_Sand_Castle_Gate.geometry
        }
        material={texture_4}
        position={
          nodes.Scene_3_Summer_4_Bike_Sign_Summer_3_2_Sand_Castle_Gate.position
        }
      />

      <AnimateMesh
        axis={"y"}
        amplitude={0.1}
        speed={4}
        position={
          nodes.Scene_3_Summer_4_Bike_Sign_Summer_3_2001_umbrella.position
        }
        base={0}
        offset={2.36}
      >
        <mesh
          geometry={
            nodes.Scene_3_Summer_4_Bike_Sign_Summer_3_2001_umbrella.geometry
          }
          material={texture_4}
        />
      </AnimateMesh>

      <mesh
        geometry={nodes.Scene_3_Summer_4_Bike_Sign_Summer_3_2.geometry}
        material={texture_4}
        position={nodes.Scene_3_Summer_4_Bike_Sign_Summer_3_2.position}
      />
      {Object.entries(N).map(([key, n]) => (
        <mesh
          key={key}
          ref={(m) => {
            if (m) cards.current[key] = m;
          }}
          geometry={n.geometry}
          material={key === "loop" ? texture_4 : texture_2}
          position={[n.position.x, n.position.y - HIDE, n.position.z]}
          userData={{ home: n.position.y }}
        />
      ))}
    </group>
  );
}

