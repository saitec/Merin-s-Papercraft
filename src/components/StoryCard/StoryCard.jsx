import { useEffect, useRef, useState } from "react";
import "./StoryCard.css";
import { useExperienceStore } from "../../store/useExperienceStore";
import { useTourStore } from "../../store/useTourStore";
import { useRoomStore } from "../../store/useRoomStore";
import { CLIPPINGS, LINKEDIN } from "../../content/merin";
import { STOPS } from "../../content/tour";
import { Ink } from "./Ink";

// One card per stop: the real footage on top, the story under it. Nothing else on that side.

const HOLD = 5600; // ms each clip or page stays up
const CALM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const byId = Object.fromEntries(CLIPPINGS.map((c) => [c.id, c]));

// A clip that waits for the camera: its poster shows at once, and the video only starts to load and
// play when the room has stopped moving, so the two never fight over the same moment.
const Clip = ({ m }) => {
  const ref = useRef();
  const arrived = useTourStore((s) => s.arrived);
  useEffect(() => {
    if (arrived && !CALM) ref.current.play().catch(() => {});
  }, [arrived]);
  return <video ref={ref} src={m.src} poster={m.src.replace(/\.mp4$/, "_poster.webp")} muted controls={CALM} loop playsInline preload="none" aria-label={m.caption} />;
};

// real clips and pages from the stop, or the story's own picture when it has none
const Media = ({ media, img, live }) => {
  const [k, setK] = useState(0);
  const n = media.length;
  useEffect(() => {
    if (!live || n < 2) return;
    const id = setInterval(() => setK((v) => v + 1), HOLD);
    return () => clearInterval(id);
  }, [live, n, k]);

  if (!n) return img ? <div className="story-media"><img src={img} alt="" decoding="async" draggable="false" /></div> : null;
  const m = media[k % n];
  return (
    <div className="story-media">
      {m.type === "video" ? (
        <Clip key={m.src} m={m} />
      ) : (
        <img key={m.src} className="is-page" src={m.src} alt={m.caption} decoding="async" draggable="false" />
      )}
      <a className="story-source" href={m.href} target="_blank" rel="noreferrer" title={m.caption}>
        {m.source} ↗
      </a>
      {n > 1 && (
        <div className="story-dots">
          {media.map((x, i) => (
            <button key={x.src} className={i === k % n ? "is-on" : ""} onClick={() => setK(i)} aria-label={`Show ${x.caption}`} />
          ))}
        </div>
      )}
    </div>
  );
};

// Write to Merin. The note folds itself into a plane and flies out through the moon gate. Nothing
// is stored or sent from here: the words go on the visitor's clipboard, ready to paste on LinkedIn.
const Note = () => {
  const [text, setText] = useState("");
  const [copied, setCopied] = useState(false);
  const sent = useTourStore((s) => s.sent);
  const sendNote = useTourStore((s) => s.sendNote);
  const send = async (e) => {
    e.preventDefault();
    const words = text.trim();
    if (!words) return;
    try {
      await navigator.clipboard.writeText(words);
      setCopied(true);
    } catch {
      setCopied(false);
    }
    e.target.querySelector?.("textarea")?.blur();
    sendNote(words);
  };
  if (sent)
    return (
      <div className="note">
        <p>{copied ? "Your note is copied. Paste it into a message to Merin and it's delivered." : "One last step: send it to Merin on LinkedIn."}</p>
        {!copied && <p className="note-words">{text}</p>}
        <a className="story-button" href={LINKEDIN} target="_blank" rel="noreferrer">
          Open LinkedIn
        </a>
        <button className="story-link" onClick={() => useTourStore.setState({ sent: false })}>
          Write another
        </button>
      </div>
    );
  return (
    <form className="note" onSubmit={send}>
      <label htmlFor="note-text">Write her a note</label>
      <textarea id="note-text" rows={2} maxLength={280} value={text} placeholder="Hi Merin, I have an idea" onChange={(e) => setText(e.target.value)} />
      <button className="story-button" disabled={!text.trim()}>
        Fold it and fly it
      </button>
    </form>
  );
};

const StoryCard = () => {
  const index = useTourStore((s) => s.index);
  const free = useTourStore((s) => s.free);
  const flying = useTourStore((s) => !!s.sentAt);
  const canFly = useTourStore((s) => s.canFly);
  const step = useTourStore((s) => s.step);
  const enterFree = useTourStore((s) => s.enterFree);
  const ready = useExperienceStore((s) => s.isExperienceReady);
  const reading = useExperienceStore((s) => s.isInfoPanelOpen);
  const progress = useRoomStore((s) => s.progress());
  const [more, setMore] = useState(null);
  const stop = STOPS[index];
  const c = byId[stop.clip];
  const open = more === stop.id;
  const up = !free && !flying && !reading;
  const Shout = c.start ? "h1" : "h2";

  const start = () => {
    step(1);
    // this button is about to leave: hand the keyboard to Next
    requestAnimationFrame(() => document.querySelector(".tour-next")?.focus({ preventScroll: true }));
  };

  return (
    <div className="story-layer">
      <article key={stop.id} className={`story ${c.start ? "is-first" : ""} ${up ? "is-up" : ""} ${open ? "is-open" : ""}`} inert={!up}>
        {!c.end && !c.start && <Media media={stop.media} img={c.img} live={up} />}
        <div className="story-text">
          <Shout className="shout">
            <Ink text={c.shout} />
          </Shout>
          <p>
            <Ink text={(!canFly && c.flat) || c.dek} />
          </p>
          {open && <p>{c.body}</p>}
          {c.body && (
            <button className="story-link" onClick={() => setMore(open ? null : stop.id)} aria-expanded={open}>
              {open ? "Show less" : "Read more"}
            </button>
          )}
          {c.cta && (
            <a className="story-button" href={c.cta.href} target="_blank" rel="noreferrer">
              {c.cta.label}
            </a>
          )}
          {c.start && (
            <button className={`story-button ${ready ? "" : "is-loading"}`} style={{ "--k": progress }} disabled={!ready} onClick={start}>
              {ready ? "Show me around" : "Opening the room"}
            </button>
          )}
          {c.end && <Note />}
          {c.end && canFly && (
            <button className="story-link" onClick={enterFree}>
              Fly the plane yourself
            </button>
          )}
        </div>
      </article>
    </div>
  );
};

export default StoryCard;
