import { useEffect, useState } from "react";
import "./Stills.css";
import { STOPS } from "../../content/tour";
import { partOf } from "../../Experience/parts";
import { layoutFor } from "../../Experience/utils/layout";
import { useExperienceStore } from "../../store/useExperienceStore";
import { useRoomStore } from "../../store/useRoomStore";
import { useTourStore } from "../../store/useTourStore";

// One picture of every stop, taken from the room itself (public/stills). It holds the place of a
// quarter that hasn't been delivered yet, and of the whole room where there is no 3D.

const size = () => [window.innerWidth, window.innerHeight];
const Stills = () => {
  const index = useTourStore((s) => s.index);
  const busy = useTourStore((s) => s.free || !!s.sentAt);
  const ready = useExperienceStore((s) => s.isExperienceReady);
  const lit = useExperienceStore((s) => s.isSceneReady);
  const stop = STOPS[index];
  const missing = useRoomStore((s) => s.mode === "stills" || !s.up.includes(partOf(stop)));
  const need = ready && !busy && (missing || !lit);
  const [shown, setShown] = useState(null);
  if (need && shown !== stop.id) setShown(stop.id);
  const [[W, H], setSize] = useState(size);
  useEffect(() => {
    const fit = () => setSize(size());
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);
  if (shown !== stop.id) return null;

  // the stage is the middle two thirds of the picture, framed the way CustomCamera frames the card
  const { stage } = layoutFor(W, H);
  const { w, h } = stop.focus;
  const zoom = W < 600 ? 1 / 0.86 : 1;
  const side = 1.5 * zoom * Math.max(w, h) * Math.min((stage.y1 - stage.y0) / h, (stage.x1 - stage.x0) / w);
  return (
    <img
      key={stop.id}
      className={`still ${need ? "is-on" : ""}`}
      src={`./stills/${stop.id}.webp`}
      alt=""
      draggable="false"
      style={{ width: side, left: (stage.x0 + stage.x1) / 2, top: (stage.y0 + stage.y1) / 2 }}
    />
  );
};

export default Stills;
