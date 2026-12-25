import { useEffect, useState } from "react";
import "./StoryCard.css";
import { useExperienceStore } from "../../store/useExperienceStore";
import { useTourStore } from "../../store/useTourStore";
import { CLIPPINGS, LINKEDIN } from "../../content/merin";
import { STOPS } from "../../content/tour";
import { Ink } from "./Ink";

// One card per stop: the real footage on top, the story under it. Nothing else on that side.

const HOLD = 5600; // ms each clip or page stays up
const byId = Object.fromEntries(CLIPPINGS.map((c) => [c.id, c]));

// real clips and pages from the stop, or the story's own picture when it has none
const Media = ({ media, img, live }) => {
  const [k, setK] = useState(0);
  const n = media.length;
  useEffect(() => {
    if (!live || n < 2) return;
    const id = setInterval(() => setK((v) => v + 1), HOLD);
    return () => clearInterval(id);
  }, [live, n, k]);

  if (!n) return img ? <div className="story-media"><img src={img} alt="" draggable="false" /></div> : null;
  const m = media[k % n];
  return (
    <div className="story-media">
      {m.type === "video" ? (
        <video key={m.src} src={m.src} poster={m.src.replace(/\.mp4$/, "_poster.webp")} muted autoPlay loop playsInline preload="auto" aria-label={m.caption} />
      ) : (
        <img key={m.src} className="is-page" src={m.src} alt={m.caption} draggable="false" />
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
  const flying = useTourStore((s) => !!s.sentAt || s.intro);
  const step = useTourStore((s) => s.step);
  const enterFree = useTourStore((s) => s.enterFree);
  const setReaderOpen = useTourStore((s) => s.setReaderOpen);
  const live = useExperienceStore((s) => s.isExperienceReady && !s.isInfoPanelOpen);
  const [more, setMore] = useState(null);
  const stop = STOPS[index];
  const c = byId[stop.clip];
  const open = more === stop.id;

  useEffect(() => {
    setReaderOpen(false);
  }, [index, setReaderOpen]);

  return (
    <div className="story-layer">
      <article key={stop.id} className={`story ${live && !free && !flying ? "is-up" : ""} ${open ? "is-open" : ""}`} aria-hidden={!live || free || flying}>
        {!c.end && <Media media={stop.media} img={c.img} live={live && !free} />}
        <div className="story-text">
          <h2>
            <Ink text={c.shout} />
          </h2>
          {open && <h3>{c.headline}</h3>}
          {(open || c.start || c.end) && (
            <p>
              <Ink text={c.dek} />
            </p>
          )}
          {open && <p className="story-more">{c.body}</p>}
          {!c.start && !c.end && (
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
            <button className="story-button" onClick={() => step(1)}>
              Show me around
            </button>
          )}
          {c.end && <Note />}
          {c.end && (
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
