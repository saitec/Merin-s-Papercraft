import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// three's GLTFLoader probes AVIF support with an embedded AVIF image. This site
// has no AVIF textures, and hosts that review media (Claude artifacts) refuse
// AVIF, so drop the probe: the loader then just reports AVIF as unsupported.
const noAvifProbe = {
  name: 'no-avif-probe',
  renderChunk(code) {
    const out = code.replace(/data:image\/avif;base64,[A-Za-z0-9+/=]+/g, 'data:,')
    return out === code ? null : { code: out, map: null }
  },
}

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [react(), noAvifProbe],
})
