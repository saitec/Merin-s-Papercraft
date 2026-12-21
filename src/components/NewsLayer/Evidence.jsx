import React, { useEffect, useRef, useState } from "react";

// "Real world" receipts: a taped photo card that hinges up beside the clipping and keeps
// swapping between the stop's b-roll clips and page screenshots, so every story on the wall is
// tied to something that really happened. A thin bar runs along the bottom so you can see when
// the next one is coming. Click it to open the source.

const HOLD = 5600; // ms each item stays up
const SWAP = 380; // ms to fold down before the next one rises

// the official marks, shown next to the source when the source is that company
const SOURCE_LOGO = {
  PUMA: "puma",
  Meta: "meta",
  "Meta for Business": "meta",
  "Meta for Developers": "meta",
  "Meta Newsroom": "meta",
  fal: "fal",
  "FORMULA 1": "f1",
};

const Evidence = ({ media, show }) => {
  const [i, setI] = useState(0);
  const [up, setUp] = useState(false);
  const timers = useRef([]);
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));

  useEffect(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    if (!show || !media.length) {
      setUp(false);
      return;
    }
    // rise a beat after the camera lands, then keep cycling
    later(() => setUp(true), 450);
    if (media.length > 1) {
      const id = setInterval(() => {
        setUp(false);
        later(() => {
          setI((k) => (k + 1) % media.length);
          setUp(true);
        }, SWAP);
      }, HOLD);
      timers.current.push(id);
    }
    return () => timers.current.forEach((t) => (clearTimeout(t), clearInterval(t)));
  }, [show, media]);

  if (!media.length) return null;
  const m = media[i % media.length];
  const logo = SOURCE_LOGO[m.source];

  return (
    <a
      className={`evidence ${up ? "is-up" : ""} ${i % 2 ? "is-alt" : ""}`}
      href={m.href}
      target="_blank"
      rel="noreferrer"
      aria-hidden={!up}
      tabIndex={up ? 0 : -1}
      title={`Open the source: ${m.source}`}
    >
      <span className="ev-tape" />
      <span className="ev-paper">
        <span className="ev-media">
          {m.type === "video" ? (
            <video key={m.src} src={m.src} poster={m.src.replace(/\.mp4$/, "_poster.webp")} muted autoPlay loop playsInline preload="auto" />
          ) : (
            <img key={m.src} src={m.src} alt="" draggable="false" />
          )}
          <span className="ev-stamp">Real world</span>
          {media.length > 1 && (
            <span className="ev-count">
              {(i % media.length) + 1}/{media.length}
            </span>
          )}
          {media.length > 1 && up && <span className="ev-timer" key={`t-${i}`} style={{ "--hold": `${HOLD}ms` }} />}
        </span>
        <span className="ev-cap" key={`c-${i}`}>
          <span className="ev-caption">{m.caption}</span>
          <span className="ev-source">
            {logo && <img className="ev-logo" src={`./logos/${logo}.webp`} alt="" draggable="false" />}
            {m.source} ↗
          </span>
        </span>
      </span>
    </a>
  );
};

export default Evidence;
