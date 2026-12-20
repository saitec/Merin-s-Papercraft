import { create } from "zustand";
import { STOPS } from "../content/tour";

// Which section of the room the virtual camera is on. Everything (camera, clipping, evidence
// card, navigator) follows `index`; `arrived` turns true when the camera finishes its glide.
// Stepping past the last stop switches on `free`: free roam, where you circle, look around and
// zoom as you like. Going to any stop (go) switches it off again.
export const useTourStore = create((set, get) => ({
  index: 0,
  from: 0,
  arrived: true,
  readerOpen: false,
  free: false,
  go: (i) => {
    const n = STOPS.length;
    const next = ((i % n) + n) % n;
    if (next === get().index && !get().free) return;
    set({ from: get().index, index: next, arrived: false, free: false });
  },
  step: (d) => {
    const { index, free } = get();
    if (free) return;
    if (d > 0 && index === STOPS.length - 1) {
      set({ free: true, arrived: true });
      return;
    }
    get().go(index + d);
  },
  enterFree: () => set({ free: true, arrived: true }),
  setArrived: (v) => set({ arrived: v }),
  setReaderOpen: (v) => set({ readerOpen: v }),
}));
