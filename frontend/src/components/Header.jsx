import React from "react";

export default function Header({ onScanClick }) {
  return (
    <header className="header">
      <div className="header__inner">
        <div className="brand">
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
            <rect x="1" y="1" width="26" height="26" rx="6" stroke="#ff8a3d" strokeWidth="1.5" />
            <path d="M7 14h3l2-6 4 12 2-6h3" stroke="#e7edf2" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="brand__name">
            pulmo<span className="brand__accent">scan</span>
          </span>
        </div>
        <nav className="nav">
          <a href="#how" className="nav__link">
            How it works
          </a>
          <a href="#dataset" className="nav__link">
            Dataset
          </a>
          <button className="btn btn--ghost" onClick={onScanClick}>
            Run a scan
          </button>
        </nav>
      </div>

      <style>{`
        .header {
          position: sticky;
          top: 0;
          z-index: 50;
          backdrop-filter: blur(10px);
          background: rgba(10, 14, 19, 0.82);
          border-bottom: 1px solid var(--line);
        }
        .header__inner {
          max-width: 1180px;
          margin: 0 auto;
          padding: 16px 28px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .brand {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .brand__name {
          font-family: var(--font-mono);
          font-size: 17px;
          font-weight: 600;
          letter-spacing: 0.01em;
          color: var(--film);
          text-transform: lowercase;
        }
        .brand__accent {
          color: var(--amber);
        }
        .nav {
          display: flex;
          align-items: center;
          gap: 28px;
        }
        .nav__link {
          font-size: 14px;
          color: var(--film-dim);
          text-decoration: none;
          transition: color 0.15s ease;
        }
        .nav__link:hover {
          color: var(--film);
        }
        @media (max-width: 640px) {
          .nav__link { display: none; }
        }
      `}</style>
    </header>
  );
}
