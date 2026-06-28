import React from "react";

export default function Disclaimer() {
  return (
    <section className="disclaimer-section">
      <div className="disclaimer">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true" className="disclaimer__icon">
          <path d="M10 1.5L18.5 17H1.5L10 1.5Z" stroke="#ff8a3d" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M10 7.5v4.2M10 14.3v.1" stroke="#ff8a3d" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        <div>
          <p className="disclaimer__title">Not a medical device</p>
          <p className="disclaimer__body">
            This tool is a student / portfolio project for learning and
            demonstration. It is not approved for clinical use, has not been
            validated on real-world patient populations, and should never
            replace evaluation by a qualified radiologist or physician. If
            you or someone else has symptoms of pneumonia or respiratory
            illness, seek medical care.
          </p>
        </div>
      </div>

      <style>{`
        .disclaimer-section {
          max-width: 1180px;
          margin: 0 auto;
          padding: 0 28px 64px;
        }
        .disclaimer {
          display: flex;
          gap: 16px;
          background: var(--amber-dim);
          border: 1px solid rgba(255,138,61,0.25);
          border-radius: var(--radius-md);
          padding: 20px 24px;
        }
        .disclaimer__icon {
          flex-shrink: 0;
          margin-top: 2px;
        }
        .disclaimer__title {
          font-size: 14px;
          font-weight: 600;
          color: #ffb88a;
          margin: 0 0 6px;
        }
        .disclaimer__body {
          font-size: 13px;
          line-height: 1.65;
          color: #d9b89a;
          margin: 0;
          max-width: 720px;
        }
      `}</style>
    </section>
  );
}
