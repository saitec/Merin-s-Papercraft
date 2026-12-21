import React from "react";

// The wall's job card, lifted off the wall and re-set big and crisp so every line is readable.
// It hinges up over the card once the camera has landed, writes its lines one by one, and
// swipes a highlighter across the line the story is about. Logos arrive as round stickers.

const LOGO_ALT = {
  puma: "PUMA",
  meta: "Meta",
  ey: "EY",
  redbull: "Red Bull",
  ferrari: "Ferrari",
  mercedes: "Mercedes-Benz",
  bmw: "BMW",
  f1: "Formula 1",
  isro: "ISRO",
  fal: "fal",
};

const Sticky = ({ stop, show }) => {
  const st = stop.sticky;
  if (!st) return null;
  return (
    <div className={`sticky sticky--${st.tone} ${show ? "is-up" : ""}`} aria-hidden={!show}>
      <div className="sticky-card">
      <div className="sticky-tape" />
      <div className="sticky-paper">
        <div className="sticky-head">
          <h3 className="sticky-title">{st.title}</h3>
          <span className="sticky-dates">{st.dates}</span>
        </div>
        <ul className="sticky-lines">
          {st.lines.map((l, i) => (
            <li
              key={l}
              className={st.active === i ? "is-active" : st.active != null ? "is-dim" : ""}
              style={{ "--i": i }}
            >
              <span className="sticky-line">{l}</span>
            </li>
          ))}
        </ul>
      </div>
      </div>
    </div>
  );
};

export default Sticky;
