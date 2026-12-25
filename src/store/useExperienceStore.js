import { create } from "zustand";
import { useRoomStore } from "./useRoomStore";

// isSceneReady: the first part of the room is lit and compiled. isExperienceReady: it is on screen
// (or the stills are standing in for it), so the tour can start.
const stills = useRoomStore.getState().mode === "stills";
export const useExperienceStore = create((set) => ({
  isExperienceReady: stills,
  isSceneReady: false,
  isInfoPanelOpen: false,
  setIsExperienceReady: (bool) => set({ isExperienceReady: bool }),
  setIsSceneReady: (bool) => set({ isSceneReady: bool }),
  setIsInfoPanelOpen: (bool) => set({ isInfoPanelOpen: bool }),
}));
useRoomStore.subscribe((s, was) => {
  if (s.run !== was.run) useExperienceStore.setState({ isSceneReady: false });
  if (s.mode === "stills" && was.mode !== "stills") useExperienceStore.setState({ isExperienceReady: true });
});
