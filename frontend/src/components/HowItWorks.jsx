import React from "react";
import "./shared.css";

const STEPS = [
  {
    n: "intake",
    title: "Image upload",
    desc: "Your X-ray is resized to 150×150px and normalized — the same preprocessing applied to every image the model was trained on.",
  },
  {
    n: "extract",
    title: "Feature extraction",
    desc: "Convolutional layers scan the image for texture and density patterns — the same opacity and consolidation cues radiologists look for.",
  },
  {
    n: "score",
    title: "Classification",
    desc: "A sigmoid output produces a single score from 0 to 1. Above 0.5 reads as pneumonia; the distance from 0.5 becomes the confidence shown.",
  },
];

export default function HowItWorks() {
  return (
    <section className="section" id="how">
      <div className="section__head">
        <span className="eyebrow">Pipeline</span>
        <h2 className="section__title">What happens after you drop a file in</h2>
        <p className="section__desc">
          Three steps, all running through the trained CNN — no manual review in
          the loop. The model never sees anything except pixel values.
        </p>
      </div>

      <div className="steps">
        {STEPS.map((s, i) => (
          <div className="step" key={s.n}>
            <span className="step__index mono">0{i + 1}</span>
            <h3 className="step__title">{s.title}</h3>
            <p className="step__desc">{s.desc}</p>
          </div>
        ))}
      </div>

      <style>{`
        .steps {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1px;
          background: var(--line);
          border: 1px solid var(--line);
          border-radius: var(--radius-md);
          overflow: hidden;
        }
        .step {
          background: var(--bg-panel);
          padding: 32px 28px;
        }
        .step__index {
          font-size: 12px;
          color: var(--amber);
          letter-spacing: 0.05em;
        }
        .step__title {
          font-size: 17px;
          font-weight: 600;
          margin: 14px 0 10px;
        }
        .step__desc {
          font-size: 14px;
          line-height: 1.65;
          color: var(--film-dim);
          margin: 0;
        }
        @media (max-width: 760px) {
          .steps { grid-template-columns: 1fr; }
        }
      `}</style>
    </section>
  );
}
