import { create } from "zustand";
import { PARTS, partOf } from "../Experience/parts";
import { STOPS } from "../content/tour";
import { useTourStore } from "./useTourStore";

// What is on screen behind the words, and how much of it has arrived.
//   mode   "room" is the real 3D room. "stills" shows a picture of each stop instead: for computers
//          without 3D, and as the last resort when 3D keeps failing. The tour works the same.
//   open   the parts of the room being loaded, in order. up: the ones already standing.
//   late   the ones that wouldn't load; Room.jsx keeps trying them while the rest carries on
//   run    goes up by one when the graphics chip drops the page and the room is built again
const FIRST = ["winter", "people"];
const COUNT = FIRST.reduce((n, p) => n + PARTS[p].length + 1, 0);

// can this browser draw the room at all?
const canDraw = () => {
  if (new URLSearchParams(location.search).has("stills")) return false;
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    if (!gl || !gl.getExtension("EXT_color_buffer_float")) return false;
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const name = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : "";
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return !/swiftshader|llvmpipe|software|basic render/i.test(name);
  } catch {
    return false;
  }
};

export const useRoomStore = create((set, get) => ({
  mode: canDraw() ? "room" : "stills",
  open: FIRST,
  up: [],
  late: [],
  got: 0,
  run: 0,
  progress: () => Math.min(1, get().got / COUNT),
  arrived: () => set((s) => ({ got: s.got + 1 })),
  want: (part) => !get().open.includes(part) && set((s) => ({ open: [...s.open, part] })),
  // one part is standing (or gave up for now): start on the next
  partDone: (part, ok = true) => {
    set((s) => ({ up: ok && !s.up.includes(part) ? [...s.up, part] : s.up, late: ok ? s.late.filter((p) => p !== part) : [...new Set([...s.late, part])] }));
    const { open, up, late } = get();
    if (!FIRST.every((p) => up.includes(p))) return;
    if (open.every((p) => up.includes(p) || late.includes(p))) {
      const next = Object.keys(PARTS).find((p) => !open.includes(p));
      if (next) get().want(next);
      else if (up.length === Object.keys(PARTS).length) document.documentElement.dataset.full = "1";
    }
  },
  rebuild: () => set((s) => (s.run >= 2 ? { mode: "stills" } : { run: s.run + 1, open: FIRST, up: [], late: [] })),
  useStills: () => set({ mode: "stills" }),
}));

// wherever the visitor heads, that part comes first
useTourStore.subscribe((s, was) => s.index !== was.index && useRoomStore.getState().want(partOf(STOPS[s.index])));
const grounded = (s) => s.mode === "stills" && useTourStore.setState({ canFly: false, intro: false, free: false, sentAt: 0, night: false, arrived: true });
grounded(useRoomStore.getState());
useRoomStore.subscribe((s, was) => s.mode !== was.mode && grounded(s));
if (import.meta.env.DEV) Object.assign(window, { __room: useRoomStore, __stops: STOPS.map((s) => s.id) });
