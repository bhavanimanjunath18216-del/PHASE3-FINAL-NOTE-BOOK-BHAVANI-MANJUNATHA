import React, { useState, useCallback, useRef } from "react";
import "./shared.css";
import { API_URL } from "../config.js";

const STATES = {
  IDLE: "idle",
  PREVIEW: "preview",
  SCANNING: "scanning",
  RESULT: "result",
  ERROR: "error",
};

export default function Detector() {
  const [state, setState] = useState(STATES.IDLE);
  const [imageSrc, setImageSrc] = useState(null);
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [isDragOver, setIsDragOver] = useState(false);
  const inputRef = useRef(null);

  const handleFile = useCallback((f) => {
    if (!f) return;
    if (!["image/png", "image/jpeg", "image/jpg"].includes(f.type)) {
      setErrorMsg("Use a PNG or JPG image of a chest X-ray.");
      setState(STATES.ERROR);
      return;
    }
    setFile(f);
    setImageSrc(URL.createObjectURL(f));
    setState(STATES.PREVIEW);
    setResult(null);
  }, []);

  const onDrop = useCallback(
    (e) => {
      e.preventDefault();
      setIsDragOver(false);
      const f = e.dataTransfer.files?.[0];
      handleFile(f);
    },
    [handleFile]
  );

  const onInputChange = (e) => {
    const f = e.target.files?.[0];
    handleFile(f);
  };

  const reset = () => {
    setState(STATES.IDLE);
    setImageSrc(null);
    setFile(null);
    setResult(null);
    setErrorMsg("");
  };

  const runScan = async () => {
    if (!file) return;
    setState(STATES.SCANNING);

    const formData = new FormData();
    formData.append("image", file);

    try {
      const res = await fetch(`${API_URL}/predict`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "The server couldn't process that image.");
      }

      // small delay so the scan animation reads as deliberate, not instant
      await new Promise((r) => setTimeout(r, 700));
      setResult(data);
      setState(STATES.RESULT);
    } catch (err) {
      setErrorMsg(
        err.message?.includes("fetch") || err.message?.includes("Failed")
          ? "Couldn't reach the scoring server. Check that the backend is running and the API URL is configured."
          : err.message
      );
      setState(STATES.ERROR);
    }
  };

  return (
    <section className="detector" id="detector">
      <div className="detector__head">
        <span className="eyebrow">Detector</span>
        <h2 className="section__title" style={{ margin: "14px 0 0" }}>
          Drop in a chest X-ray
        </h2>
      </div>

      <div className="detector__panel">
        {state === STATES.IDLE && (
          <div
            className={`dropzone ${isDragOver ? "dropzone--active" : ""}`}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={onDrop}
            onClick={() => inputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
            }}
            aria-label="Upload a chest X-ray image"
          >
            <input
              ref={inputRef}
              type="file"
              accept="image/png, image/jpeg"
              onChange={onInputChange}
              hidden
            />
            <div className="dropzone__corners" aria-hidden="true">
              <span /><span /><span /><span />
            </div>
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true">
              <rect x="6" y="4" width="28" height="32" rx="2" stroke="#5a6b7a" strokeWidth="1.5" />
              <path d="M14 16h12M14 22h12M14 28h8" stroke="#5a6b7a" strokeWidth="1.5" strokeLinecap="round" />
              <circle cx="29" cy="11" r="6" fill="#0a0e13" stroke="#ff8a3d" strokeWidth="1.5" />
              <path d="M29 8.5v5M26.5 11h5" stroke="#ff8a3d" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <p className="dropzone__title">Drag a film here, or click to browse</p>
            <p className="dropzone__sub mono">PNG or JPG · works best with a clear frontal chest X-ray</p>
          </div>
        )}

        {state === STATES.ERROR && (
          <div className="dropzone dropzone--error" onClick={() => inputRef.current?.click()} role="button" tabIndex={0}>
            <input ref={inputRef} type="file" accept="image/png, image/jpeg" onChange={onInputChange} hidden />
            <svg width="36" height="36" viewBox="0 0 36 36" fill="none" aria-hidden="true">
              <circle cx="18" cy="18" r="15" stroke="#e2554a" strokeWidth="1.6" />
              <path d="M18 11v9M18 24.5v.2" stroke="#e2554a" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
            <p className="dropzone__title">{errorMsg}</p>
            <p className="dropzone__sub mono">Click to try a different file</p>
          </div>
        )}

        {(state === STATES.PREVIEW || state === STATES.SCANNING) && (
          <div className="scan-stage">
            <div className="film-frame">
              <img src={imageSrc} alt="Uploaded chest X-ray preview" className="film-frame__img" />
              {state === STATES.SCANNING && (
                <>
                  <div className="film-frame__scanline" />
                  <div className="film-frame__grid" aria-hidden="true" />
                </>
              )}
              <div className="film-frame__tag mono">
                {state === STATES.SCANNING ? "ANALYZING…" : "READY"}
              </div>
            </div>

            <div className="scan-stage__actions">
              {state === STATES.PREVIEW && (
                <>
                  <button className="btn btn--primary" onClick={runScan}>
                    Run scan
                  </button>
                  <button className="btn btn--ghost" onClick={reset}>
                    Choose a different image
                  </button>
                </>
              )}
              {state === STATES.SCANNING && (
                <div className="scan-progress">
                  <div className="scan-progress__bar">
                    <div className="scan-progress__fill" />
                  </div>
                  <span className="mono scan-progress__label">running inference on the model</span>
                </div>
              )}
            </div>
          </div>
        )}

        {state === STATES.RESULT && result && (
          <ResultView result={result} imageSrc={imageSrc} onReset={reset} />
        )}
      </div>

      <style>{`
        .detector {
          max-width: 1180px;
          margin: 0 auto;
          padding: 24px 28px 96px;
        }
        .detector__head {
          max-width: 640px;
          margin-bottom: 32px;
        }
        .detector__panel {
          background: var(--bg-panel);
          border: 1px solid var(--line);
          border-radius: var(--radius-lg);
          padding: 8px;
          min-height: 420px;
          display: flex;
        }
        .dropzone {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 14px;
          border: 1.5px dashed var(--line-bright);
          border-radius: var(--radius-md);
          padding: 80px 24px;
          cursor: pointer;
          position: relative;
          transition: border-color 0.15s ease, background 0.15s ease;
        }
        .dropzone:hover {
          border-color: var(--steel);
          background: rgba(255,255,255,0.012);
        }
        .dropzone--active {
          border-color: var(--amber);
          background: rgba(255,138,61,0.04);
        }
        .dropzone--error {
          border-color: rgba(226, 85, 74, 0.4);
        }
        .dropzone__corners span {
          position: absolute;
          width: 14px;
          height: 14px;
          border: 1.5px solid var(--steel);
          opacity: 0.5;
        }
        .dropzone__corners span:nth-child(1) { top: 14px; left: 14px; border-right: none; border-bottom: none; }
        .dropzone__corners span:nth-child(2) { top: 14px; right: 14px; border-left: none; border-bottom: none; }
        .dropzone__corners span:nth-child(3) { bottom: 14px; left: 14px; border-right: none; border-top: none; }
        .dropzone__corners span:nth-child(4) { bottom: 14px; right: 14px; border-left: none; border-top: none; }
        .dropzone__title {
          font-size: 16px;
          font-weight: 500;
          margin: 0;
          color: var(--film);
        }
        .dropzone__sub {
          font-size: 12px;
          color: var(--steel);
          margin: 0;
        }

        .scan-stage {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 28px;
          padding: 32px;
        }
        .film-frame {
          position: relative;
          width: 100%;
          max-width: 360px;
          aspect-ratio: 1;
          background: #04060a;
          border-radius: var(--radius-md);
          overflow: hidden;
          border: 1px solid var(--line-bright);
        }
        .film-frame__img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          filter: grayscale(1) contrast(1.08);
        }
        .film-frame__scanline {
          position: absolute;
          left: 0; right: 0;
          height: 3px;
          background: linear-gradient(90deg, transparent, var(--amber), transparent);
          box-shadow: 0 0 20px 3px rgba(255,138,61,0.6);
          animation: sweep 1.6s linear infinite;
        }
        @keyframes sweep {
          0% { top: 0%; }
          100% { top: 100%; }
        }
        .film-frame__grid {
          position: absolute;
          inset: 0;
          background-image:
            repeating-linear-gradient(0deg, rgba(255,138,61,0.06) 0px, transparent 1px, transparent 24px),
            repeating-linear-gradient(90deg, rgba(255,138,61,0.06) 0px, transparent 1px, transparent 24px);
        }
        .film-frame__tag {
          position: absolute;
          bottom: 10px;
          left: 10px;
          font-size: 11px;
          letter-spacing: 0.06em;
          color: var(--amber);
          background: rgba(10,14,19,0.75);
          padding: 4px 8px;
          border-radius: 3px;
        }
        .scan-stage__actions {
          display: flex;
          gap: 12px;
          align-items: center;
          flex-wrap: wrap;
          justify-content: center;
        }
        .scan-progress {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
          width: 280px;
        }
        .scan-progress__bar {
          width: 100%;
          height: 4px;
          border-radius: 2px;
          background: var(--steel-dim);
          overflow: hidden;
        }
        .scan-progress__fill {
          height: 100%;
          width: 40%;
          background: var(--amber);
          border-radius: 2px;
          animation: indeterminate 1.1s ease-in-out infinite;
        }
        @keyframes indeterminate {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(250%); }
        }
        .scan-progress__label {
          font-size: 11px;
          color: var(--steel);
          letter-spacing: 0.03em;
        }
        @media (prefers-reduced-motion: reduce) {
          .film-frame__scanline { animation: none; top: 50%; }
          .scan-progress__fill { animation: none; width: 60%; }
        }
      `}</style>
    </section>
  );
}

function ResultView({ result, imageSrc, onReset }) {
  const isPneumonia = result.label === "PNEUMONIA";
  return (
    <div className="result">
      <div className="result__visual">
        <div className="film-frame film-frame--static">
          <img src={imageSrc} alt="Analyzed chest X-ray" className="film-frame__img" />
        </div>
      </div>

      <div className="result__detail">
        <div className={`result__badge ${isPneumonia ? "result__badge--alert" : "result__badge--clear"}`}>
          <span className="result__badge-dot" />
          {isPneumonia ? "Pneumonia signs detected" : "No pneumonia signs detected"}
        </div>

        <div className="result__confidence">
          <div className="result__confidence-row">
            <span className="mono result__confidence-label">model confidence</span>
            <span className="mono result__confidence-value">{result.confidence}%</span>
          </div>
          <div className="result__confidence-bar">
            <div
              className={`result__confidence-fill ${isPneumonia ? "result__confidence-fill--alert" : "result__confidence-fill--clear"}`}
              style={{ width: `${result.confidence}%` }}
            />
          </div>
        </div>

        <p className="result__note">
          {isPneumonia
            ? "The model found patterns consistent with pneumonia — typically increased opacity or consolidation in the lung fields. This is a screening signal, not a diagnosis."
            : "The model didn't find patterns consistent with pneumonia in this image. A clear result doesn't rule out other conditions outside this model's scope."}
        </p>

        <div className="result__actions">
          <button className="btn btn--primary" onClick={onReset}>
            Scan another image
          </button>
        </div>
      </div>

      <style>{`
        .result {
          flex: 1;
          display: grid;
          grid-template-columns: 280px 1fr;
          gap: 32px;
          padding: 28px;
          align-items: start;
        }
        .film-frame--static {
          max-width: none;
        }
        .result__badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          font-weight: 600;
          padding: 8px 14px;
          border-radius: 100px;
          margin-bottom: 24px;
        }
        .result__badge-dot {
          width: 7px; height: 7px; border-radius: 50%;
        }
        .result__badge--alert {
          background: var(--amber-dim);
          color: #ffb88a;
        }
        .result__badge--alert .result__badge-dot { background: var(--amber); }
        .result__badge--clear {
          background: var(--green-dim);
          color: #8fe9bf;
        }
        .result__badge--clear .result__badge-dot { background: var(--green); }

        .result__confidence {
          margin-bottom: 20px;
        }
        .result__confidence-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 8px;
        }
        .result__confidence-label {
          font-size: 11px;
          letter-spacing: 0.06em;
          color: var(--steel);
          text-transform: uppercase;
        }
        .result__confidence-value {
          font-size: 13px;
          color: var(--film);
          font-weight: 600;
        }
        .result__confidence-bar {
          height: 6px;
          background: var(--steel-dim);
          border-radius: 3px;
          overflow: hidden;
        }
        .result__confidence-fill {
          height: 100%;
          border-radius: 3px;
          transition: width 0.6s ease;
        }
        .result__confidence-fill--alert { background: var(--amber); }
        .result__confidence-fill--clear { background: var(--green); }

        .result__note {
          font-size: 14px;
          line-height: 1.65;
          color: var(--film-dim);
          margin: 0 0 28px;
        }

        @media (max-width: 640px) {
          .result {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
