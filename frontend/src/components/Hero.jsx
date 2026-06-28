import React from "react";
import "./shared.css";

export default function Hero({ onCtaClick }) {
  return (
    <section className="hero">
      <div className="hero__inner">
        <div className="hero__copy">
          <span className="eyebrow">CNN-based screening tool</span>
          <h1 className="hero__title">
            Read the film
            <br />
            before the <span className="hero__title-accent">radiologist</span> does.
          </h1>
          <p className="hero__desc">
            Upload a chest X-ray and a convolutional neural network — trained on
            the Kaggle chest X-ray pneumonia dataset of 5,856 pediatric scans —
            flags signs of pneumonia in seconds. Built for triage support and
            learning, not for diagnosis.
          </p>
          <div className="hero__actions">
            <button className="btn btn--primary" onClick={onCtaClick}>
              Upload an X-ray
            </button>
            <a href="#how" className="hero__link">
              See how scoring works →
            </a>
          </div>
          <div className="hero__stats">
            <div className="stat">
              <span className="stat__num mono">5,856</span>
              <span className="stat__label">training images</span>
            </div>
            <div className="stat__div" />
            <div className="stat">
              <span className="stat__num mono">2</span>
              <span className="stat__label">classes — normal / pneumonia</span>
            </div>
            <div className="stat__div" />
            <div className="stat">
              <span className="stat__num mono">~150px</span>
              <span className="stat__label">model input resolution</span>
            </div>
          </div>
        </div>

        <div className="hero__visual" aria-hidden="true">
          <div className="lightbox">
            <div className="lightbox__bar">
              <span className="lightbox__dot" />
              <span className="lightbox__dot" />
              <span className="lightbox__dot" />
              <span className="lightbox__label mono">FILM_004.PNG</span>
            </div>
            <div className="lightbox__film">
              <svg viewBox="0 0 300 320" className="ribcage" xmlns="http://www.w3.org/2000/svg">
                <ellipse cx="150" cy="150" rx="118" ry="140" fill="none" stroke="#3a4654" strokeWidth="2" />
                {[...Array(8)].map((_, i) => (
                  <path
                    key={i}
                    d={`M ${42 + i * 4} ${60 + i * 24} Q 150 ${50 + i * 26} ${258 - i * 4} ${60 + i * 24}`}
                    fill="none"
                    stroke="#2e3946"
                    strokeWidth="3"
                  />
                ))}
                <rect x="128" y="70" width="44" height="170" rx="18" fill="none" stroke="#3a4654" strokeWidth="2" />
              </svg>
              <div className="lightbox__scanline" />
              <div className="lightbox__crosshair" style={{ top: "38%", left: "44%" }} />
            </div>
            <div className="lightbox__readout mono">
              <span>SCANNING</span>
              <span className="lightbox__readout-dots">
                <i />
                <i />
                <i />
              </span>
            </div>
          </div>
          <div className="hero__glow" />
        </div>
      </div>

      <style>{`
        .hero {
          padding: 64px 28px 40px;
          max-width: 1180px;
          margin: 0 auto;
        }
        .hero__inner {
          display: grid;
          grid-template-columns: 1.05fr 0.95fr;
          gap: 56px;
          align-items: center;
        }
        .hero__title {
          font-size: 52px;
          font-weight: 800;
          line-height: 1.06;
          letter-spacing: -0.02em;
          margin: 0 0 22px;
        }
        .hero__title-accent {
          color: var(--amber);
        }
        .hero__desc {
          font-size: 17px;
          line-height: 1.7;
          color: var(--film-dim);
          max-width: 480px;
          margin: 0 0 32px;
        }
        .hero__actions {
          display: flex;
          align-items: center;
          gap: 24px;
          margin-bottom: 48px;
        }
        .hero__link {
          font-size: 14px;
          color: var(--steel);
          text-decoration: none;
          transition: color 0.15s ease;
        }
        .hero__link:hover {
          color: var(--film);
        }
        .hero__stats {
          display: flex;
          align-items: center;
          gap: 20px;
          padding-top: 24px;
          border-top: 1px solid var(--line);
        }
        .stat {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .stat__num {
          font-size: 19px;
          font-weight: 600;
          color: var(--film);
        }
        .stat__label {
          font-size: 12px;
          color: var(--steel);
          line-height: 1.3;
          max-width: 110px;
        }
        .stat__div {
          width: 1px;
          height: 32px;
          background: var(--line-bright);
        }

        .hero__visual {
          position: relative;
          display: flex;
          justify-content: center;
        }
        .hero__glow {
          position: absolute;
          width: 360px;
          height: 360px;
          background: radial-gradient(circle, rgba(255,138,61,0.12), transparent 70%);
          z-index: 0;
          border-radius: 50%;
        }
        .lightbox {
          position: relative;
          z-index: 1;
          width: 320px;
          background: var(--bg-panel);
          border: 1px solid var(--line-bright);
          border-radius: var(--radius-md);
          overflow: hidden;
          box-shadow: 0 30px 60px -20px rgba(0,0,0,0.5);
        }
        .lightbox__bar {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 10px 12px;
          background: var(--bg-panel-raised);
          border-bottom: 1px solid var(--line);
        }
        .lightbox__dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: var(--steel-dim);
        }
        .lightbox__label {
          margin-left: 8px;
          font-size: 11px;
          color: var(--steel);
          letter-spacing: 0.04em;
        }
        .lightbox__film {
          position: relative;
          height: 280px;
          background: linear-gradient(180deg, #060809 0%, #0d1216 60%, #060809 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
        }
        .ribcage {
          width: 75%;
          height: 90%;
          opacity: 0.9;
        }
        .lightbox__scanline {
          position: absolute;
          left: 0;
          right: 0;
          height: 2px;
          background: linear-gradient(90deg, transparent, var(--amber) 40%, var(--amber) 60%, transparent);
          box-shadow: 0 0 16px 2px rgba(255,138,61,0.5);
          animation: scan 3.2s ease-in-out infinite;
        }
        @keyframes scan {
          0%, 100% { top: 8%; opacity: 0.9; }
          50% { top: 90%; opacity: 0.5; }
        }
        .lightbox__crosshair {
          position: absolute;
          width: 34px;
          height: 34px;
          border: 1px solid rgba(255,138,61,0.55);
          border-radius: 50%;
        }
        .lightbox__crosshair::before, .lightbox__crosshair::after {
          content: "";
          position: absolute;
          background: rgba(255,138,61,0.55);
        }
        .lightbox__crosshair::before {
          left: -8px; right: -8px; top: 50%; height: 1px;
        }
        .lightbox__crosshair::after {
          top: -8px; bottom: -8px; left: 50%; width: 1px;
        }
        .lightbox__readout {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 10px 14px;
          font-size: 11px;
          letter-spacing: 0.08em;
          color: var(--amber);
          background: var(--bg-panel-raised);
          border-top: 1px solid var(--line);
        }
        .lightbox__readout-dots {
          display: flex;
          gap: 4px;
        }
        .lightbox__readout-dots i {
          width: 4px; height: 4px; border-radius: 50%;
          background: var(--amber);
          animation: blink 1.4s infinite ease-in-out;
        }
        .lightbox__readout-dots i:nth-child(2) { animation-delay: 0.2s; }
        .lightbox__readout-dots i:nth-child(3) { animation-delay: 0.4s; }
        @keyframes blink {
          0%, 80%, 100% { opacity: 0.2; }
          40% { opacity: 1; }
        }

        @media (max-width: 900px) {
          .hero__inner {
            grid-template-columns: 1fr;
          }
          .hero__title { font-size: 38px; }
          .hero__visual { margin-top: 12px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .lightbox__scanline { animation: none; top: 40%; }
          .lightbox__readout-dots i { animation: none; opacity: 0.6; }
        }
      `}</style>
    </section>
  );
}
