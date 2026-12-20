// Turn Draco-compressed .glb models into plain glTF the Claude artifact host can serve.
//
//   node scripts/models-to-text.mjs <outDir> public/models/A.glb public/models/B.glb ...
//
// For each model it writes two files into <outDir>:
//   A.json      the glTF scene, with Draco decoded (no decoder .wasm needed)
//   A.b64.txt   the mesh buffer as base64 text
// src/Experience/utils/dataUrlFetch.js turns the .b64.txt back into bytes in the
// browser. Hosts that serve .glb files (Vercel, Netlify, GitHub Pages) don't need this.
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import draco3d from "draco3dgltf";
import { mkdirSync, writeFileSync } from "node:fs";
import { basename } from "node:path";

export async function modelsToText(outDir, files) {
  mkdirSync(outDir, { recursive: true });
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
    "draco3d.decoder": await draco3d.createDecoderModule(),
  });
  for (const file of files) {
    const name = basename(file).replace(/\.glb$/, "");
    const doc = await io.read(file);
    for (const ext of doc.getRoot().listExtensionsUsed())
      if (ext.extensionName === "KHR_draco_mesh_compression") ext.dispose();
    const buffers = doc.getRoot().listBuffers();
    if (buffers.length !== 1) throw new Error(`${file}: expected 1 buffer, found ${buffers.length}`);
    buffers[0].setURI("buffer.bin");
    const { json, resources } = await io.writeJSON(doc);
    if ((json.images || []).length) throw new Error(`${file}: embedded images are not supported here`);
    json.buffers[0].uri = `${name}.b64.txt`;
    writeFileSync(`${outDir}/${name}.json`, JSON.stringify(json));
    writeFileSync(`${outDir}/${name}.b64.txt`, Buffer.from(resources["buffer.bin"]).toString("base64"));
    console.log(`  ${name}: ${(resources["buffer.bin"].byteLength / 1e6).toFixed(2)} MB of mesh data`);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [outDir, ...files] = process.argv.slice(2);
  if (!outDir || !files.length) {
    console.error("usage: node scripts/models-to-text.mjs <outDir> <model.glb> [...]");
    process.exit(1);
  }
  await modelsToText(outDir, files);
}
