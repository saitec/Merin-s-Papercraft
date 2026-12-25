// One source of truth for where things sit on screen, shared by the camera (which frames each
// wall piece inside the "stage") and the CSS (which places the story card).
// All numbers are CSS pixels.

export const TOP = 72; // under the name and the three links
export const NAV = 92; // the section navigator at the bottom

export const isStacked = (W, H) => W < 760 || W / H < 0.9;

// `npm run dev`, then open /?still: the bare room on a square, for taking public/stills (scripts/stills.py)
const STILL = import.meta.env.DEV && new URLSearchParams(window.location.search).has("still");

export const layoutFor = (W, H) => {
  if (STILL) return { mode: "side", colW: 0, stage: { x0: W / 6, y0: H / 6, x1: (W * 5) / 6, y1: (H * 5) / 6 } };
  if (isStacked(W, H)) {
    const top = W < 760 ? 60 : TOP;
    const avail = H - top - NAV;
    const stageH = Math.round(avail * (W >= 600 ? 0.52 : 0.46)); // tablets in portrait: more wall
    return {
      mode: "stack",
      stage: { x0: 10, y0: top, x1: W - 10, y1: top + stageH },
      card: { top: top + stageH + 8, height: avail - stageH - 16 },
    };
  }
  const colW = Math.round(Math.min(560, Math.max(330, W * 0.34)));
  return {
    mode: "side",
    colW,
    stage: { x0: 28, y0: TOP + 8, x1: W - colW - 52, y1: H - NAV - 14 },
  };
};

// Publish the layout as CSS variables so the overlay follows the same boxes.
export const applyLayoutVars = () => {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const L = layoutFor(W, H);
  const s = document.documentElement.style;
  document.documentElement.dataset.layout = L.mode;
  s.setProperty("--st-x", `${L.stage.x0}px`);
  s.setProperty("--st-y", `${L.stage.y0}px`);
  s.setProperty("--st-w", `${L.stage.x1 - L.stage.x0}px`);
  s.setProperty("--st-h", `${L.stage.y1 - L.stage.y0}px`);
  if (L.mode === "side") {
    s.setProperty("--col-w", `${L.colW}px`);
  } else {
    s.setProperty("--card-top", `${L.card.top}px`);
    s.setProperty("--card-h", `${L.card.height}px`);
  }
};
