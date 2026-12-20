import React, { useEffect, useMemo, useState } from "react";
import "./NewsLayer.css";
import { useExperienceStore } from "../../store/useExperienceStore";
import { useTourStore } from "../../store/useTourStore";
import { CLIPPINGS, DATELINE, WIRE } from "../../content/merin";
import { STOPS } from "../../content/tour";
import Evidence from "./Evidence";

// "a *b* c" -> a <mark>b</mark> c  (a highlighter swipe, like a marked-up news screenshot)
export const Ink = ({ text }) =>
  text.split("*").map((part, i) =>
    i % 2 ? <mark key={i}>{part}</mark> : <React.Fragment key={i}>{part}</React.Fragment>,
  );

// A torn newsprint edge: a seeded jagged polygon, different for every clipping.
const tornEdge = (seed) => {
  let s = 0;
  for (const c of seed) s = (s * 31 + c.charCodeAt(0)) >>> 0;
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const pts = [];
  const n = 22, m = 16;
  for (let i = 0; i <= n; i++) pts.push(`${(i / n) * 100}% ${rnd() * 1.6}%`);
  for (let i = 1; i <= m; i++) pts.push(`${100 - rnd() * 2.2}% ${(i / m) * 100}%`);
  for (let i = n - 1; i >= 0; i--) pts.push(`${(i / n) * 100}% ${100 - rnd() * 1.6}%`);
  for (let i = m - 1; i >= 1; i--) pts.push(`${rnd() * 2.2}% ${(i / m) * 100}%`);
  return `polygon(${pts.join(",")})`;
};

const Story = ({ c, full }) => (
  <>
    <h2 className="clip-headline">{c.headline}</h2>
    {full && c.img && (
      <figure className="clip-figure">
        <img src={c.img} alt="" loading="lazy" draggable="false" />
      </figure>
    )}
    {c.dek && (
      <p className="clip-dek">
        <Ink text={c.dek} />
      </p>
    )}
    {c.list && (
      <ul className="clip-list">
        {c.list.map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ul>
    )}
    {full && c.body && <p className="clip-body">{c.body}</p>}
    {full && c.cta && (
      <a className="clip-cta" href={c.cta.href} target="_blank" rel="noreferrer">
        {c.cta.label}
      </a>
    )}
    <div className="clip-folio">
      <span>The Merin Times</span>
      <span>{c.folio}</span>
    </div>
  </>
);

const NewsLayer = () => {
  const index = useTourStore((s) => s.index);
  const arrived = useTourStore((s) => s.arrived);
  const free = useTourStore((s) => s.free);
  const setReaderOpen = useTourStore((s) => s.setReaderOpen);
  const [open, setOpenState] = useState(null);
  const isInfoPanelOpen = useExperienceStore((s) => s.isInfoPanelOpen);
  const isExperienceReady = useExperienceStore((s) => s.isExperienceReady);

  const setOpen = (id) => {
    setOpenState(id);
    setReaderOpen(!!id);
  };

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const edges = useMemo(
    () => Object.fromEntries(CLIPPINGS.map((c) => [c.id, tornEdge(c.id)])),
    [],
  );
  const byId = useMemo(() => Object.fromEntries(CLIPPINGS.map((c) => [c.id, c])), []);
  const live = isExperienceReady && !isInfoPanelOpen;
  const reading = open && byId[open];
  const stop = STOPS[index];

  return (
    <div className={`news-layer ${live ? "is-live" : ""}`}>
      <div className="wire">
        <span className="wire-label">AI Wire</span>
        <div className="wire-track">
          <div className="wire-run">
            {[0, 1].map((k) => (
              <span key={k} aria-hidden={k === 1}>
                {WIRE.map((w) => (
                  <span className="wire-item" key={w}>
                    {w}
                  </span>
                ))}
              </span>
            ))}
          </div>
        </div>
      </div>

      <header className="masthead">
        <div className="masthead-name">The Merin Times</div>
        <div className="masthead-line">{DATELINE}</div>
      </header>

      {STOPS.map((st, i) => {
        const c = byId[st.clip];
        if (!c) return null;
        const up = live && i === index && !open && !free;
        return (
          <article
            key={st.id}
            className={`clip clip--stop ${c.list ? "clip--text" : ""} ${up ? "is-up" : ""}`}
            style={{ "--tilt": `${i % 2 ? 1.4 : -1.6}deg` }}
            onClick={() => up && setOpen(c.id)}
            aria-hidden={!up}
          >
            <div className="clip-tape" />
            <div className="clip-paper" style={{ clipPath: edges[c.id] }}>
              <Story c={c} />
              <div className="clip-more">Read the story</div>
            </div>
          </article>
        );
      })}

      <Evidence
        key={stop.id}
        media={stop.media}
        show={live && arrived && !open && !free}
      />

      <div
        className={`reader ${reading ? "is-open" : ""}`}
        onClick={() => setOpen(null)}
      >
        {reading && (
          <article className="reader-page" onClick={(e) => e.stopPropagation()}>
            <div className="clip-tape" />
            <div className="clip-paper" style={{ clipPath: edges[reading.id] }}>
              <button className="reader-close" onClick={() => setOpen(null)}>
                Fold it up
              </button>
              <Story c={reading} full />
            </div>
          </article>
        )}
      </div>
    </div>
  );
};

export default NewsLayer;
