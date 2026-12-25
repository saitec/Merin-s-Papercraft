import React from "react";
import { Canvas } from "@react-three/fiber";

import Scene from "./Scene";

const Experience = () => {
  return (
    <Canvas
      id="canvas-container"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        transformOrigin: "center center",
      }}
      flat
      gl={{ antialias: false, powerPreference: "high-performance" }}
    >
      <Scene />
      <color attach="background" args={["#14100d"]} />
    </Canvas>
  );
};

export default Experience;
