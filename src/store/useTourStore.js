import { create } from "zustand";
import { STOPS } from "../content/tour";

// Which section of the room the virtual camera is on. Everything (camera, clipping, evidence
// card, navigator) follows `index`; `arrived` turns true when the camera finishes its glide.
// Stepping past the last stop switches on `free`: you fly the paper plane yourself. Going to any
// stop (go) lands it again.
export const useTourStore = create((set, get) => ({
  index: 0,
  from: 0,
  arrived: true,
  free: false,
  canFly: true, // false when stills stand in for the 3D room
  night: false, // lamps off: the pointer is a torch
  hoops: 0, // flown through in look-around mode
  sentAt: 0, // when the visitor's note was handed over (it unfolds, folds, flies)
  intro: true, // the letter has the screen until it takes off
  note: "",
  sent: false,
  go: (i) => {
    const n = STOPS.length;
    const next = ((i % n) + n) % n;
    if (next === get().index && !get().free) return;
    set({ from: get().index, index: next, arrived: false, free: false, sentAt: 0 });
  },
  step: (d) => {
    const { index, free } = get();
    if (free) return;
    if (d > 0 && index === STOPS.length - 1) {
      if (get().canFly) set({ free: true, arrived: true });
      else get().go(0);
      return;
    }
    get().go(index + d);
  },
  enterFree: () => get().canFly && set({ free: true, arrived: true, intro: false }),
  toggleNight: () => set((s) => ({ night: !s.night })),
  setHoops: (n) => set({ hoops: n }),
  sendNote: (note) => set(get().canFly ? { note, sentAt: performance.now() } : { note, sent: true }),
  landNote: () => set({ sentAt: 0, sent: true }),
  setArrived: (v) => set({ arrived: v }),
}));
if (import.meta.env.DEV) window.__tour = useTourStore;
