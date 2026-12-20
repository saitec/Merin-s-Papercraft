import React from "react";
import "./InfoPanel.css";
import { useCurveProgressStore } from "../../store/useCurveProgressStore";
import { CAREER, DATELINE, LINKEDIN, NUMBERS, WIRE } from "../../content/merin";
import { Ink } from "../NewsLayer/NewsLayer";

const progressMoveRanges = {
  winter: { start: 0, end: 0.235 },
  spring: { start: 0.235, end: 0.49 },
  summer: { start: 0.49, end: 0.74 },
  fall: { start: 0.74, end: 1 },
};

const seasonImages = {
  winter: "./images/blue.webp",
  spring: "./images/green.webp",
  summer: "./images/orange.webp",
  fall: "./images/red.webp",
};

const getSeason = (scrollProgress) => {
  for (const [season, range] of Object.entries(progressMoveRanges)) {
    if (scrollProgress >= range.start && scrollProgress <= range.end) {
      return season;
    }
  }
  return "winter";
};

const InfoPanel = () => {
  const scrollProgress = useCurveProgressStore((state) => state.scrollProgress);
  const season = getSeason(scrollProgress);

  return (
    <div
      className="info-panel"
      style={{ backgroundImage: `url(${seasonImages[season]})` }}
    >
      <div className="info-box">
        <article className="broadsheet">
          <header className="bs-masthead">
            <div className="bs-ears">
              <span>Vol. XIII</span>
              <span>Price: one scroll</span>
            </div>
            <h1 className="bs-name">The Merin Times</h1>
            <div className="bs-dateline">{DATELINE.split(" · Scroll")[0]}</div>
          </header>

          <section className="bs-lead">
            <h2>Merin Mandanna helps India put AI to work</h2>
            <p className="bs-standfirst">
              <Ink text="AI Partnerships at Meta. *Enterprise & startup GTM*, eCommerce and retail. Ex-PUMA, LOOP and EY." />
            </p>
            <p className="bs-copy">
              For thirteen years she has worked where brands, business and
              technology meet. Today she helps startups and enterprises across
              India adopt Meta's AI, moving use cases from exploration to real
              deployment, and runs developer programs and case studies along
              the way.
            </p>
          </section>

          <div className="bs-cols">
            <section className="bs-career">
              <h3>The career, in brief</h3>
              <ol>
                {CAREER.map(([when, role, where]) => (
                  <li key={when + role}>
                    <span className="bs-when">{when}</span>
                    <span className="bs-role">{role}</span>
                    <span className="bs-where">{where}</span>
                  </li>
                ))}
              </ol>
            </section>

            <aside className="bs-side">
              <h3>By the numbers</h3>
              <dl className="bs-numbers">
                {NUMBERS.map(([n, label]) => (
                  <div key={label}>
                    <dt>{n}</dt>
                    <dd>{label}</dd>
                  </div>
                ))}
              </dl>

              <h3>AI Wire</h3>
              <ul className="bs-wire">
                {WIRE.slice(0, 5).map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            </aside>
          </div>

          <section className="bs-letters">
            <h3>Letters to the editor</h3>
            <p>
              Building with AI in India, or just want to talk F1 and sneakers?{" "}
              <a href={LINKEDIN} target="_blank" rel="noreferrer">
                Write to Merin on LinkedIn
              </a>
              .
            </p>
          </section>

          <footer className="bs-credits">
            Papercraft world forked from{" "}
            <a
              href="https://github.com/andrewwoan/aimee-xus-papercraft-world"
              target="_blank"
              rel="noreferrer"
            >
              Andrew Woan's open-source build
            </a>{" "}
            (MIT). Illustrations made with Nano Banana 3 on Sloosh.
          </footer>
        </article>
      </div>
    </div>
  );
};

export default InfoPanel;
