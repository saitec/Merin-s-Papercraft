import React, { useEffect } from "react";
import "./TourNav.css";
import { useTourStore } from "../../store/useTourStore";
import { useExperienceStore } from "../../store/useExperienceStore";
import { STOPS } from "../../content/tour";

// Section-by-section navigation: one wheel flick, swipe, arrow key or click moves the camera
// exactly one stop. A long trackpad fling still only moves one, so nothing gets skipped.

const canMove = () => {
  const ex = useExperienceStore.getState();
  return ex.isExperienceReady && !ex.isInfoPanelOpen && !useTourStore.getState().readerOpen;
};
// in free roam the camera takes the wheel, drags and keys itself (CustomCamera.jsx)
const touring = () => !useTourStore.getState().free;

const TourNav = () => {
  const index = useTourStore((s) => s.index);
  const free = useTourStore((s) => s.free);
  const step = useTourStore((s) => s.step);
  const go = useTourStore((s) => s.go);
  const live = useExperienceStore((s) => s.isExperienceReady && !s.isInfoPanelOpen);

  useEffect(() => {
    if (free) document.documentElement.dataset.free = "1";
    else delete document.documentElement.dataset.free;
  }, [free]);

  useEffect(() => {
    let acc = 0;
    let last = 0;
    let movedAt = 0;
    let locked = false;
    const move = (d) => {
      if (!canMove()) return;
      useTourStore.getState().step(d);
      movedAt = performance.now();
      locked = true;
      acc = 0;
    };

    const onWheel = (e) => {
      if (e.target.closest?.(".info-panel, .reader") || !touring()) return;
      e.preventDefault();
      const t = performance.now();
      if (locked && t - last > 240 && t - movedAt > 650) locked = false;
      last = t;
      if (locked) return;
      const d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      acc += e.deltaMode === 1 ? d * 30 : d;
      if (Math.abs(acc) > 40) move(Math.sign(acc));
    };

    let tx = 0;
    let ty = 0;
    let tracking = false;
    const onTouchStart = (e) => {
      if (e.target.closest?.(".info-panel, .reader, a, button") || !touring()) return;
      tracking = true;
      tx = e.touches[0].clientX;
      ty = e.touches[0].clientY;
    };
    const onTouchEnd = (e) => {
      if (!tracking) return;
      tracking = false;
      const t = e.changedTouches[0];
      const dx = tx - t.clientX;
      const dy = ty - t.clientY;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 36) return;
      move(Math.sign(Math.abs(dy) >= Math.abs(dx) ? dy : dx));
    };

    const onKey = (e) => {
      if (e.target.closest?.("input, textarea") || !touring()) return;
      const k = e.key;
      if (["ArrowDown", "ArrowRight", "PageDown", " "].includes(k)) {
        e.preventDefault();
        if (canMove()) useTourStore.getState().step(1);
      } else if (["ArrowUp", "ArrowLeft", "PageUp"].includes(k)) {
        e.preventDefault();
        if (canMove()) useTourStore.getState().step(-1);
      } else if (k === "Home" && canMove()) {
        useTourStore.getState().go(0);
      } else if (k === "End" && canMove()) {
        useTourStore.getState().go(STOPS.length - 1);
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const stop = STOPS[index];
  const n = STOPS.length;
  // stops that step through one card count as one section
  const keys = STOPS.map((s) => s.group || s.id);
  const sections = new Set(keys).size;
  const section = new Set(keys.slice(0, index + 1)).size;
  const inGroup = stop.group ? STOPS.filter((s) => s.group === stop.group) : null;
  const beat = inGroup ? inGroup.indexOf(stop) + 1 : 0;
  const last = index === n - 1;

  return (
    <>
    <div className={`free-hint ${live && free ? "is-up" : ""}`} aria-hidden={!free}>
      <span className="free-hint-title">Free roam</span>
      <span className="free-hint-tips">
        <span>scroll to circle the room</span>
        <span>drag to look around</span>
        <span>pinch or ⌘ + scroll to zoom</span>
      </span>
      <button className="free-hint-back" onClick={() => go(0)} tabIndex={free ? 0 : -1}>
        ↺ Take the tour again
      </button>
    </div>
    <nav className={`tour-nav ${live ? "is-live" : ""} ${free ? "is-free" : ""}`} aria-label="Sections">
      <div className="tour-ticks">
        {STOPS.map((s, i) => (
          <button
            key={s.id}
            className={`tour-tick ${i === index && !free ? "is-on" : ""} ${i < index || free ? "is-past" : ""} ${s.group && STOPS[i - 1]?.group === s.group ? "is-joined" : ""}`}
            onClick={() => canMove() && go(i)}
            aria-label={`${i + 1}. ${s.label}`}
            title={s.label}
          />
        ))}
      </div>
      <div className="tour-row">
        <button className="tour-arrow" onClick={() => canMove() && (free ? go(n - 1) : step(-1))} aria-label="Previous section">
          ‹
        </button>
        <div className="tour-label" aria-live="polite">
          <span className="tour-count">
            {free ? "the end" : `${String(section).padStart(2, "0")} / ${String(sections).padStart(2, "0")}`}
          </span>
          <span className="tour-name">{free ? "Free roam" : last ? `${stop.label} · next: free roam` : stop.label}</span>
          {inGroup && !free ? <span className="tour-beat">{beat} of {inGroup.length}</span> : null}
        </div>
        <button className="tour-arrow" onClick={() => canMove() && (free ? go(0) : step(1))} aria-label={free ? "Start the tour again" : "Next section"}>
          ›
        </button>
      </div>
    </nav>
    </>
  );
};

export default TourNav;
