import "./TopBar.css";
import { useExperienceStore } from "../../store/useExperienceStore";
import { useTourStore } from "../../store/useTourStore";

const TopBar = () => {
  const ready = useExperienceStore((s) => s.isExperienceReady);
  const open = useExperienceStore((s) => s.isInfoPanelOpen);
  const setOpen = useExperienceStore((s) => s.setIsInfoPanelOpen);
  const free = useTourStore((s) => s.free);
  const night = useTourStore((s) => s.night);
  const canFly = useTourStore((s) => s.canFly);
  const { go, enterFree, toggleNight } = useTourStore.getState();
  return (
    <header className="top-bar" inert={open}>
      <button className="top-name" onClick={() => go(0)}>
        Merin Mandanna
      </button>
      <nav className="top-links" aria-label="More">
        {ready && canFly && (
          <>
            <button className="top-link" aria-pressed={free} onClick={() => (free ? go(useTourStore.getState().index) : enterFree())}>
              {free ? "Land" : "Fly"}
            </button>
            <button className="top-link" aria-pressed={night} onClick={toggleNight}>
              Torch
            </button>
          </>
        )}
        <button id="open-career" className="top-link" onClick={() => setOpen(true)}>
          Career
        </button>
      </nav>
    </header>
  );
};

export default TopBar;
