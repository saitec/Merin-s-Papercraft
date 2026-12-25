import { useEffect } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import Scene from "./Scene";
import Pacer from "./Pacer";
import { PARTS } from "./parts";
import { forget, lite } from "./utils/assets";
import { useRoomStore } from "../store/useRoomStore";

// If the graphics chip drops the page (a laptop waking up, too many tabs, a driver restart), build
// the room again at the stop you were on, with lighter pictures this time.
const Guard = () => {
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    const el = gl.domElement;
    const lost = (e) => {
      e.preventDefault();
      lite.on = true;
      Object.entries(PARTS).forEach(([name, maps]) => forget(name, maps));
      setTimeout(() => useRoomStore.getState().rebuild(), 300);
    };
    el.addEventListener("webglcontextlost", lost, { once: true });
    return () => el.removeEventListener("webglcontextlost", lost);
  }, [gl]);
  return null;
};

const Experience = () => {
  const run = useRoomStore((s) => s.run);
  return (
    <Canvas key={run} id="canvas-container" frameloop="never" flat gl={{ antialias: false, alpha: false, stencil: false, powerPreference: "high-performance" }} aria-hidden="true">
      <Guard />
      <Pacer />
      <color attach="background" args={["#14100d"]} />
      <Scene />
    </Canvas>
  );
};

export default Experience;
