import { useEffect, useState } from "react";
import "./TourNav.css";
import { useTourStore } from "../../store/useTourStore";
import { useExperienceStore } from "../../store/useExperienceStore";
import { CHAPTERS, SECTIONS, STOPS, sectionOf } from "../../content/tour";

// Five chapters, and a big Next that says where it goes. One wheel flick, swipe, arrow key or
// click moves the camera exactly one stop. A long trackpad fling still only moves one, so nothing gets skipped.

const canMove = () => {
  const ex = useExperienceStore.getState();
  return ex.isExperienceReady && !ex.isInfoPanelOpen && !useTourStore.getState().sentAt;
};
// while you fly, the plane has the pointer (show/Show.jsx)
const touring = () => !useTourStore.getState().free;

const TourNav = () => {
  const index = useTourStore((s) => s.index);
  const free = useTourStore((s) => s.free);
  const hoops = useTourStore((s) => s.hoops);
  const flying = useTourStore((s) => !!s.sentAt || s.intro);
  const step = useTourStore((s) => s.step);
  const go = useTourStore((s) => s.go);
  const live = useExperienceStore((s) => s.isExperienceReady && !s.isInfoPanelOpen);
  // the list of stops closes by itself once you are somewhere else
  const [sheetAt, setSheetAt] = useState(null);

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
      if (e.target.closest?.(".info-panel, .tour-sheet") || !touring()) return;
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
      if (e.target.closest?.(".info-panel, .tour-sheet, a, button, textarea") || !touring()) return;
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
      if (k === "Escape") setSheetAt(null);
      // space on a button presses that button
      if (k === " " && e.target.closest?.("button, a")) return;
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
      } else if (/^[1-5]$/.test(k) && canMove()) {
        useTourStore.getState().go(STOPS.findIndex((x) => x.chapter === CHAPTERS[k - 1].id));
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

  const sheet = sheetAt === index && !free;
  const setSheet = (open) => setSheetAt(open ? index : null);
  const canFly = useTourStore((s) => s.canFly);

  const stop = STOPS[index];
  const last = index === STOPS.length - 1;
  const inChapter = SECTIONS.filter((x) => x.chapter === stop.chapter);
  const here = sectionOf(index);
  const chapter = CHAPTERS.find((c) => c.id === stop.chapter);
  const beats = stop.group ? STOPS.filter((x) => x.group === stop.group) : null;
  const upNext = last ? (canFly ? "Fly the plane" : "Start again") : beats && STOPS[index + 1].group === stop.group ? `PUMA, ${beats.indexOf(stop) + 2} of ${beats.length}` : STOPS[index + 1].label;
  const jump = (i) => canMove() && go(i);

  return (
    <>
      {/* look-around mode: a little paper sign over every card, click one to read it */}
      <div className="signs" aria-hidden={!free}>
        {live && free && SECTIONS.map((x) => (
          <button key={x.id} id={`sign-${x.id}`} className="sign" onClick={() => jump(x.i)}>
            {x.label}
          </button>
        ))}
      </div>

      {sheet && (
        <>
          <div className="sheet-back" onClick={() => setSheet(false)} />
          <div className="tour-sheet" role="dialog" aria-label="All stops">
            {CHAPTERS.map((c) => (
              <section key={c.id}>
                <h3>{c.label}</h3>
                {SECTIONS.filter((x) => x.chapter === c.id).map((x) => (
                  <button key={x.id} aria-current={!free && SECTIONS[here].id === x.id} onClick={() => (x.i === index && !free ? setSheet(false) : jump(x.i))}>
                    {x.label}
                  </button>
                ))}
              </section>
            ))}
          </div>
        </>
      )}

      <p className="sr" aria-live="polite">
        {live && (free ? "Flying the plane" : `${stop.label}, stop ${here + 1} of ${SECTIONS.length}`)}
      </p>

      <nav inert={!live || flying} className={`tour-nav ${live && !flying ? "is-live" : ""}`} aria-label="Tour">
        {free ? (
          <p className="tour-help">
            <span className="for-mouse">{hoops === 5 ? "All five hoops! Click a sign to land there" : "Steer with the mouse, click to roll"}</span>
            <span className="for-touch">{hoops === 5 ? "All five hoops! Tap a sign to land" : "Hold and drag to steer, tap to roll"}</span>
            {hoops < 5 && <b>Hoops {hoops} of 5</b>}
          </p>
        ) : (
          <>
            <button className="tour-prev" onClick={() => canMove() && step(-1)} disabled={index === 0} aria-label="Previous">
              ‹
            </button>
            <div className="tour-chapters">
              {CHAPTERS.map((c) => {
                const on = c.id === stop.chapter;
                return (
                  <div key={c.id} className={`tour-chapter ${on ? "is-on" : ""}`}>
                    <button className="tour-chapter-name" aria-current={on} onClick={() => jump(SECTIONS.find((x) => x.chapter === c.id).i)}>
                      {c.label}
                    </button>
                    {on && <i className="tour-bar" style={{ transform: `scaleX(${(inChapter.findIndex((x) => x.id === SECTIONS[here].id) + 1) / inChapter.length})` }} />}
                  </div>
                );
              })}
            </div>
            <button className="tour-where" onClick={() => setSheet(!sheet)} aria-expanded={sheet}>
              <b>{stop.label}</b>
              <span>
                {chapter.label}, {here + 1} of {SECTIONS.length}
              </span>
            </button>
            <button className="tour-next" onClick={() => canMove() && step(1)}>
              <span className="tour-next-label">{upNext}</span>
              <span aria-hidden="true">›</span>
              <span className="sr">Next</span>
            </button>
          </>
        )}
      </nav>
    </>
  );
};

export default TourNav;
