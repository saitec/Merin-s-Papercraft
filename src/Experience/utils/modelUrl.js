import urls from "../../content/modelUrls.json";

// Where each .glb lives. Locally and on GitHub it's public/models; a host that
// stores models elsewhere (the Claude artifact keeps them as uploaded assets)
// fills src/content/modelUrls.json with { "file.glb": "url" } before building.
export const modelUrl = (file) => urls[file] ?? `./models/${file}`;
