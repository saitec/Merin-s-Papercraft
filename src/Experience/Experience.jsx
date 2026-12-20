import React from "react";
import { Canvas, extend } from "@react-three/fiber";

import * as THREE from "three/webgpu";
import * as TSL from "three/tsl";

import Scene from "./Scene";
extend(THREE);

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
      gl={async (props) => {
        const renderer = new THREE.WebGPURenderer({
          ...props,
          logarithmicDepthBuffer: true,
        });
        await renderer.init();
        return renderer;
      }}
    >
      <Scene />
      <color attach="background" args={["#111111"]} />
    </Canvas>
  );
};

export default Experience;
