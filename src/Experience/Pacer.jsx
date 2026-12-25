import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import { view } from "./realism/view";

// Keeps the beat. The room draws at one steady pace, 60 pictures a second, whatever the screen
// does: a 120 Hz laptop shows every picture twice. Even gaps look smooth; a frame rate that
// wanders between 120 and 60 looks like stutter, even though the number is higher.

const Pacer = () => {
  const get = useThree((s) => s.get);
  useEffect(() => {
    let id = 0;
    let last = 0;
    let drawn = 0;
    let n = 0;
    let every = 1;
    const seen = [];
    const beats = [];
    get().clock.elapsedTime = view.now / 1000;
    const tick = (t) => {
      id = requestAnimationFrame(tick);
      if (last) seen.push(t - last);
      last = t;
      if (seen.length === 40) {
        // the screen's own beat: the quick end of what we saw, over the last few seconds
        beats.push(seen.sort((a, b) => a - b)[10]);
        if (beats.length > 5) beats.shift();
        const beat = Math.min(...beats);
        every = Math.max(1, Math.floor(16.7 / beat + 0.15));
        view.step = beat * every;
        seen.length = 0;
      }
      if (++n % every) return;
      view.gap = drawn ? t - drawn : view.step;
      drawn = t;
      view.now += Math.min(view.gap, 34);
      get().advance(view.now / 1000);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [get]);
  return null;
};

export default Pacer;
