import React from "react";
import "./shared.css";

export default function AboutDataset() {
  return (
    <section className="section" id="dataset">
      <div className="dataset">
        <div className="dataset__copy">
          <span className="eyebrow">Source data</span>
          <h2 className="section__title" style={{ margin: "14px 0 16px" }}>
            Trained on the Kaggle chest X-ray pneumonia set
          </h2>
          <p className="section__desc" style={{ marginBottom: 24 }}>
            The model behind this tool was trained on the public{" "}
            <a
              href="https://www.kaggle.com/datasets/paultimothymooney/chest-xray-pneumonia"
              target="_blank"
              rel="noopener noreferrer"
              className="dataset__link"
            >
              Chest X-Ray Images (Pneumonia)
            </a>{" "}
            dataset — anterior-posterior chest radiographs from pediatric
            patients aged one to five, collected at Guangzhou Women and
            Children's Medical Center.
          </p>
          <ul className="dataset__list">
            <li>
              <span className="mono dataset__list-num">5,856</span>
              total labeled images across train, validation, and test splits
            </li>
            <li>
              <span className="mono dataset__list-num">2</span>
              classes — <code>NORMAL</code> and <code>PNEUMONIA</code>
            </li>
            <li>
              <span className="mono dataset__list-num">~3:1</span>
              class imbalance toward pneumonia, corrected for during training with
              class weighting
            </li>
          </ul>
        </div>

        <div className="dataset__sample" aria-hidden="true">
          <div className="sample-card">
            <div className="sample-card__head mono">NORMAL</div>
            <div className="sample-card__img sample-card__img--normal">
              <svg viewBox="0 0 100 110" width="100%" height="100%">
                <ellipse cx="50" cy="55" rx="42" ry="50" fill="none" stroke="#3a4654" strokeWidth="1.4" />
                <rect x="42" y="26" width="16" height="60" rx="7" fill="none" stroke="#3a4654" strokeWidth="1.2" />
              </svg>
            </div>
          </div>
          <div className="sample-card sample-card--flag">
            <div className="sample-card__head mono">PNEUMONIA</div>
            <div className="sample-card__img sample-card__img--pneumonia">
              <svg viewBox="0 0 100 110" width="100%" height="100%">
                <ellipse cx="50" cy="55" rx="42" ry="50" fill="none" stroke="#3a4654" strokeWidth="1.4" />
                <rect x="42" y="26" width="16" height="60" rx="7" fill="none" stroke="#3a4654" strokeWidth="1.2" />
                <ellipse cx="34" cy="62" rx="14" ry="18" fill="rgba(255,138,61,0.18)" stroke="#ff8a3d" strokeWidth="1" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .dataset {
          display: grid;
          grid-template-columns: 1.2fr 0.8fr;
          gap: 56px;
          align-items: center;
        }
        .dataset__link {
          color: var(--amber);
          text-decoration: underline;
          text-decoration-color: rgba(255,138,61,0.4);
        }
        .dataset__list {
          list-style: none;
          padding: 0;
          margin: 0;
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .dataset__list li {
          display: flex;
          align-items: baseline;
          gap: 12px;
          font-size: 14px;
          color: var(--film-dim);
          padding-bottom: 14px;
          border-bottom: 1px solid var(--line);
        }
        .dataset__list li:last-child { border-bottom: none; }
        .dataset__list-num {
          font-size: 14px;
          font-weight: 600;
          color: var(--film);
          min-width: 64px;
        }
        .dataset__list code {
          background: var(--bg-panel-raised);
          padding: 2px 6px;
          border-radius: 3px;
          font-family: var(--font-mono);
          font-size: 12px;
          color: var(--amber);
        }

        .dataset__sample {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .sample-card {
          background: var(--bg-panel);
          border: 1px solid var(--line-bright);
          border-radius: var(--radius-md);
          overflow: hidden;
        }
        .sample-card__head {
          font-size: 11px;
          letter-spacing: 0.06em;
          padding: 8px 12px;
          color: var(--steel);
          border-bottom: 1px solid var(--line);
        }
        .sample-card--flag .sample-card__head { color: var(--amber); }
        .sample-card__img {
          background: #04060a;
          height: 130px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        @media (max-width: 760px) {
          .dataset { grid-template-columns: 1fr; }
          .dataset__sample { flex-direction: row; }
        }
      `}</style>
    </section>
  );
}
