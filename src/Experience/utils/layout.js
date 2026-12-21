// One source of truth for where things sit on screen, shared by the camera (which frames each
// wall piece inside the "stage") and the CSS (which places the clipping and the evidence card).
// All numbers are CSS pixels.

export const TOP = 104; // under the wire ticker and the masthead
export const NAV = 70; // the section navigator at the bottom

export const isStacked = (W, H) => W < 760 || W / H < 0.9;

export const layoutFor = (W, H) => {
  if (isStacked(W, H)) {
    const top = W < 760 ? 88 : TOP;
    const avail = H - top - NAV;
    const roomy = W >= 600; // tablets in portrait: more wall, a smaller evidence strip
    const stageH = Math.round(avail * (roomy ? 0.48 : 0.42));
    const evH = Math.round(avail * (roomy ? 0.21 : 0.24));
    return {
      mode: "stack",
      stage: { x0: 10, y0: top, x1: W - 10, y1: top + stageH },
      evidence: { top: top + stageH + 6, height: evH - 8 },
      clip: { top: top + stageH + evH + 4, bottom: NAV },
    };
  }
  const colW = Math.round(Math.min(430, Math.max(310, W * 0.3)));
  return {
    mode: "side",
    colW,
    stage: { x0: 28, y0: TOP + 16, x1: W - colW - 52, y1: H - NAV - 14 },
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
    s.setProperty("--ev-top", `${L.evidence.top}px`);
    s.setProperty("--ev-h", `${L.evidence.height}px`);
    s.setProperty("--clip-top", `${L.clip.top}px`);
  }
};
