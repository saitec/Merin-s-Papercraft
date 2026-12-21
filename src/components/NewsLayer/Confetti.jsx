import React, { useEffect, useMemo, useState } from "react";

// Paper confetti: when the tour ends and the room is yours, a few dozen cut-paper bits flutter down.
const COLOURS = ["#e98a7b", "#f0c35a", "#7fb08a", "#7b93d6", "#f2e6c9", "#c46b8e"];

const Confetti = ({ fire }) => {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!fire) return;
    setOn(true);
    const t = setTimeout(() => setOn(false), 6500);
    return () => clearTimeout(t);
  }, [fire]);
  const bits = useMemo(
    () =>
      Array.from({ length: 46 }, (_, i) => ({
        x: (i * 37.7) % 100,
        d: (i % 9) * 0.12 + (i % 4) * 0.05,
        t: 3.6 + ((i * 13) % 10) * 0.22,
        w: 8 + ((i * 7) % 9),
        h: 5 + ((i * 5) % 8),
        c: COLOURS[i % COLOURS.length],
        r: (i * 53) % 360,
        s: ((i * 17) % 7) - 3,
      })),
    [],
  );
  if (!on) return null;
  return (
    <div className="confetti" aria-hidden="true">
      {bits.map((b, i) => (
        <i
          key={i}
          style={{
            left: `${b.x}%`,
            width: b.w,
            height: b.h,
            background: b.c,
            animationDelay: `${b.d}s`,
            animationDuration: `${b.t}s`,
            "--r": `${b.r}deg`,
            "--s": `${b.s * 22}px`,
          }}
        />
      ))}
    </div>
  );
};

export default Confetti;
