import { useGLTF } from "@react-three/drei";

// Decode Draco meshes with the decoder shipped in public/draco, not a CDN.
useGLTF.setDecoderPath("./draco/");
