import React from "react";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner">
        <span className="mono footer__brand">pulmoscan</span>
        <p className="footer__text">
          Built on the{" "}
          <a
            href="https://www.kaggle.com/datasets/paultimothymooney/chest-xray-pneumonia"
            target="_blank"
            rel="noopener noreferrer"
          >
            Kaggle chest X-ray pneumonia dataset
          </a>
          . For education only — not a diagnostic tool.
        </p>
      </div>
      <style>{`
        .footer {
          border-top: 1px solid var(--line);
          padding: 32px 28px;
        }
        .footer__inner {
          max-width: 1180px;
          margin: 0 auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          flex-wrap: wrap;
        }
        .footer__brand {
          font-size: 13px;
          color: var(--steel);
          letter-spacing: 0.03em;
        }
        .footer__text {
          font-size: 13px;
          color: var(--steel);
          margin: 0;
        }
        .footer__text a {
          color: var(--film-dim);
          text-decoration: underline;
          text-decoration-color: var(--line-bright);
        }
      `}</style>
    </footer>
  );
}
