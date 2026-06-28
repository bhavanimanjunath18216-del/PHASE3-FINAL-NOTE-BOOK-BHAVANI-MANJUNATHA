import React, { useState, useCallback, useRef } from "react";
import Header from "./components/Header.jsx";
import Hero from "./components/Hero.jsx";
import Detector from "./components/Detector.jsx";
import AboutDataset from "./components/AboutDataset.jsx";
import HowItWorks from "./components/HowItWorks.jsx";
import Disclaimer from "./components/Disclaimer.jsx";
import Footer from "./components/Footer.jsx";

export default function App() {
  const detectorRef = useRef(null);

  const scrollToDetector = useCallback(() => {
    detectorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  return (
    <>
      <Header onScanClick={scrollToDetector} />
      <main>
        <Hero onCtaClick={scrollToDetector} />
        <div ref={detectorRef}>
          <Detector />
        </div>
        <HowItWorks />
        <AboutDataset />
        <Disclaimer />
      </main>
      <Footer />
    </>
  );
}
