import { useEffect, useRef } from "react";
import "./InfoPanel.css";
import { CAREER, CLIPPINGS, DATELINE, LINKEDIN, NUMBERS, WIRE } from "../../content/merin";
import { STOPS } from "../../content/tour";
import { useExperienceStore } from "../../store/useExperienceStore";
import { useTourStore } from "../../store/useTourStore";
import { Ink } from "../StoryCard/Ink";

// The Merin Times: the whole career on one page to scroll, search and print. Everything the
// room tells is here in plain text too, so nobody needs the 3D to read it.

const STORIES = STOPS.map((stop, i) => ({ stop, i, c: CLIPPINGS.find((c) => c.id === stop.clip) })).filter(({ c }) => c.body);

const Paper = () => {
  const setOpen = useExperienceStore((s) => s.setIsInfoPanelOpen);
  const close = useRef();
  useEffect(() => {
    const back = document.getElementById("open-career");
    close.current.focus({ preventScroll: true });
    const key = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("keydown", key);
      back?.focus({ preventScroll: true });
    };
  }, [setOpen]);
  const visit = (i) => {
    setOpen(false);
    useTourStore.getState().go(i);
  };

  return (
    <div className="info-panel" role="dialog" aria-modal="true" aria-label="Merin's career" onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
      <button ref={close} className="paper-close" onClick={() => setOpen(false)}>
        Close
      </button>
      <article className="broadsheet">
        <header className="bs-masthead">
          <p className="bs-name">The Merin Times</p>
          <p className="bs-dateline">{DATELINE}</p>
        </header>

        <section className="bs-lead">
          <h1>Merin Mandanna helps India put AI to work</h1>
          <p>
            For thirteen years she has worked where brands, business and technology meet. Today she helps startups and enterprises across India adopt Meta's AI, moving use cases from exploration to
            real deployment, and runs developer programs and case studies along the way.
          </p>
        </section>

        <div className="bs-cols">
          <section>
            <h2>The career, in brief</h2>
            <ol className="bs-career">
              {CAREER.map(([when, role, where]) => (
                <li key={when + role}>
                  <b>{when}</b>
                  <span>
                    {role}
                    <i>{where}</i>
                  </span>
                </li>
              ))}
            </ol>
          </section>
          <section>
            <h2>By the numbers</h2>
            <dl className="bs-numbers">
              {NUMBERS.map(([n, label]) => (
                <div key={label}>
                  <dt>{n}</dt>
                  <dd>{label}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        <section>
          <h2>Every story in the room</h2>
          <div className="bs-stories">
            {STORIES.map(({ stop, i, c }) => (
              <section key={stop.id}>
                <h3>{c.headline}</h3>
                <p>
                  <Ink text={c.dek} /> {c.body}
                </p>
                <p className="bs-links">
                  <button onClick={() => visit(i)}>See it in the room</button>
                  {[...new Map(stop.media.map((m) => [m.source, m])).values()].map((m) => (
                    <a key={m.source} href={m.href} target="_blank" rel="noreferrer">
                      {m.source}
                    </a>
                  ))}
                </p>
              </section>
            ))}
          </div>
        </section>

        <section>
          <h2>AI wire</h2>
          <ul className="bs-wire">
            {WIRE.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </section>

        <section className="bs-letters">
          <h2>Letters to the editor</h2>
          <p>
            Building with AI in India, or just want to talk F1 and sneakers?{" "}
            <a href={LINKEDIN} target="_blank" rel="noreferrer">
              Write to Merin on LinkedIn
            </a>
          </p>
        </section>
      </article>
    </div>
  );
};

const InfoPanel = () => useExperienceStore((s) => s.isInfoPanelOpen) && <Paper />;
export default InfoPanel;
