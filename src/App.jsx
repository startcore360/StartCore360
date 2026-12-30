import React, { Suspense, lazy } from "react";
import { BrowserRouter as Router } from "react-router-dom";

import Navbar from "./design-system/Navbar";
import GridSpotlight from "./design-system/GridSpotlight";
// The first screen loads with the page, so the headline is not kept waiting
import Hero from "./components/Hero";

// Lazy components
const HelpDesk = lazy(() => import("./components/HelpDesk"));
const WhatWeDoSection = lazy(() => import("./components/WhatWeDo"));
const WhoItsFor = lazy(() => import("./components/WhoItsFor"));
const ServicesPage = lazy(() => import("./components/ServicesPage"));
const StartYourStartupPage = lazy(() =>
  import("./components/StartYourStartupPage")
);
const Faq = lazy(() => import("./components/Faq"));
const Footer = lazy(() => import("./design-system/Footer"));

const SectionFallback = () => <div style={{ minHeight: "60vh" }} />;

function App() {
  return (
    <Router>
      {/* APP CONTENT */}
      <div style={{ position: "relative", zIndex: 1 }}>
        <GridSpotlight />
        {/* Lets keyboard users jump past the menu */}
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-full focus:bg-[#ffd94f] focus:px-5 focus:py-3 focus:font-semibold focus:text-[#111110]"
        >
          Skip to content
        </a>

        <Navbar />

        <main id="main" tabIndex={-1}>
          <Hero />

          <Suspense fallback={<SectionFallback />}>
            <WhatWeDoSection />
          </Suspense>

          <Suspense fallback={<SectionFallback />}>
            <WhoItsFor />
          </Suspense>

          <Suspense fallback={<SectionFallback />}>
            <ServicesPage />
          </Suspense>

          <Suspense fallback={<SectionFallback />}>
            <Faq />
          </Suspense>

          <Suspense fallback={<SectionFallback />}>
            <StartYourStartupPage />
          </Suspense>

          <Suspense fallback={null}>
            <HelpDesk />
          </Suspense>
        </main>

        <Suspense fallback={<div style={{ height: 120 }} />}>
          <Footer />
        </Suspense>
      </div>
    </Router>
  );
}

export default App;
