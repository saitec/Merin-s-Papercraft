import { useState } from "react";
import "./Letter.css";
import { useExperienceStore } from "../../store/useExperienceStore";
import { useRoomStore } from "../../store/useRoomStore";

// Merin's letter, lying under the lamp while the room is still on its way. When the room is ready
// the 3D one (show/plane.js) takes its exact place, folds itself up and flies off.
const Letter = () => {
  const ready = useExperienceStore((s) => s.isExperienceReady);
  const stills = useRoomStore((s) => s.mode === "stills");
  const [gone, setGone] = useState(false);
  if (gone || stills) return null;
  return (
    <div className={`letter ${ready ? "is-gone" : ""}`} aria-hidden="true" onTransitionEnd={(e) => e.target === e.currentTarget && ready && setGone(true)}>
      <b>Come on in</b>
      <span>and follow me</span>
    </div>
  );
};

export default Letter;
