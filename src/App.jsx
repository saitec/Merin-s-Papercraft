import { Component, lazy, Suspense, useEffect } from "react";
import TopBar from "./components/TopBar/TopBar";
import TourNav from "./components/TourNav/TourNav";
import Letter from "./components/Letter/Letter";
import Stills from "./components/Stills/Stills";
import InfoPanel from "./components/InfoPanel/InfoPanel";
import StoryCard from "./components/StoryCard/StoryCard";
import { applyLayoutVars } from "./Experience/utils/layout";
import { useRoomStore } from "./store/useRoomStore";

// The words come first; the 3D room is a separate download that arrives behind them.
const nap = (ms) => new Promise((r) => setTimeout(r, ms));
const Experience = lazy(async () => {
  for (const wait of [800, 2500, 6000]) {
    try {
      return await import("./Experience/Experience");
    } catch {
      await nap(wait);
    }
  }
  return import("./Experience/Experience");
});

// Whatever goes wrong in the room, the page stays: pictures take over from the 3D.
class Safe extends Component {
  state = { broken: false };
  static getDerivedStateFromError() {
    return { broken: true };
  }
  componentDidCatch(e) {
    console.warn("Room: showing stills instead", e);
    useRoomStore.getState().useStills();
  }
  render() {
    return this.state.broken ? null : this.props.children;
  }
}

const App = () => {
  const mode = useRoomStore((s) => s.mode);
  useEffect(() => {
    applyLayoutVars();
    window.addEventListener("resize", applyLayoutVars);
    return () => window.removeEventListener("resize", applyLayoutVars);
  }, []);
  return (
    <>
      <TopBar />
      <StoryCard />
      <TourNav />
      <InfoPanel />
      <Letter />
      <Stills />
      {mode === "room" && (
        <Safe>
          <Suspense fallback={null}>
            <Experience />
          </Suspense>
        </Safe>
      )}
    </>
  );
};

export default App;
