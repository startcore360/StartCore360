import { useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import BuildStage from "./BuildStage";
import LaunchDevices from "./LaunchDevices";
import { SERVICES } from "./services";

/* An example story, told one chapter per screen of scrolling */
const CHAPTERS = [
  {
    name: "Idea and Plan",
    title: "First, we listen.",
    description:
      "Meera bakes bread her friends love, but nobody else can order it. We turn that idea into a clear plan.",
    items: ["Idea", "Audience", "Business model", "Goal"],
  },
  {
    name: "Brand",
    title: "Then it gets a name.",
    description:
      "Meera's kitchen becomes Morrow Bakes, with a mark, colours and a voice that stay the same everywhere.",
    items: SERVICES.brand.outcomes,
    service: SERVICES.brand,
  },
  {
    name: "Website",
    title: "Now there's a front door.",
    description:
      "We design and build a website where people can see the bread, trust the baker and place an order.",
    items: SERVICES.website.outcomes,
    service: SERVICES.website,
  },
  {
    name: "Content",
    title: "People start to find her.",
    description:
      "Social pages, search and messages line up, so the same bakery shows up wherever people look.",
    items: SERVICES.content.outcomes,
    service: SERVICES.content,
  },
  {
    name: "Launch and Grow",
    title: "Open for orders.",
    description:
      "We launch, then stay on with updates and improvements. Meera is an example. Your idea is real.",
    items: SERVICES.growth.outcomes,
    service: SERVICES.growth,
  },
];

const LAST = CHAPTERS.length - 1;

/* One accent per chapter, so each part of the story feels distinct */
const ACCENTS = [
  "#f7c92b",
  "#f7c92b",
  "#ffd94f",
  "#f7c92b",
  "#f7c92b",
  "#f7c92b",
  "#f7c92b",
];

const goToContact = () =>
  document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });

/*
  The screen stays put while the page scrolls: the words change step by step and
  the drawing keeps building with every movement.
*/
const WhatWeDoSection = () => {
  const ref = useRef(null);
  const [active, setActive] = useState(0);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  // Position in steps: 0 to 4, or whole steps if motion is reduced
  const position = useTransform(scrollYProgress, (v) =>
    reduceMotion ? Math.round(v * LAST) : v * LAST
  );
  // How far the 3D model has built: -1 is the opening, 4 the launch
  const progress = useTransform(position, [0, 1, 2, 3, 4], [-1, 1.4, 2.05, 3, 4]);
  // At launch the model hands over to the finished laptop and phone
  const modelOpacity = useTransform(position, [3.45, 3.75], [1, 0]);
  const deviceOpacity = useTransform(position, [3.55, 3.9], [0, 1]);
  const deviceScale = useTransform(position, [3.55, 4], [0.9, 1]);
  const phoneY = useTransform(position, (p) => (reduceMotion ? 0 : (4 - p) * 90));

  useMotionValueEvent(scrollYProgress, "change", (v) =>
    setActive(Math.round(v * LAST))
  );

  return (
    <section
      id="how-it-works"
      ref={ref}
      aria-labelledby="how-it-works-heading"
      style={{ height: `${CHAPTERS.length * 90}svh` }}
      className="relative bg-slate-50/50"
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden flex flex-col justify-between gap-2 pt-24 sm:pt-32 pb-3 [@media(max-height:500px)]:pt-24">
        {/* Same pattern as the other section headings: label, title, line */}
        <header className="w-full max-w-3xl mx-auto px-6 text-center">
          <span className="inline-block mb-3 text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] text-yellow-600 [@media(max-height:760px)]:hidden">
            How it works
          </span>
          <h2
            id="how-it-works-heading"
            className="text-4xl sm:text-5xl [@media(max-height:600px)]:text-3xl font-black tracking-tight text-slate-900"
          >
            What we <span className="accent-word">do</span>
          </h2>
          <p className="mt-3 text-sm sm:text-lg text-slate-600 [@media(max-height:760px)]:hidden">
            From first idea to launch, in five steps. Scroll to follow one example.
          </p>
        </header>

        <div className="w-full max-w-7xl mx-auto px-6 grid lg:grid-cols-[2fr_3fr] gap-3 lg:gap-16 flex-1 min-h-0 overflow-hidden grid-rows-[auto_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)] [@media(max-height:500px)_and_(min-width:640px)]:grid-cols-2 [@media(max-height:500px)_and_(min-width:640px)]:grid-rows-[minmax(0,1fr)]">
          {/* All steps share one cell, so the height never jumps */}
          <ol className="grid lg:self-center">
            {CHAPTERS.map((chapter, i) => (
              <li
                key={chapter.name}
                className={`[grid-area:1/1] transition duration-300 ${
                  i === active
                    ? "opacity-100 translate-y-0"
                    : `opacity-0 pointer-events-none ${
                        i < active ? "-translate-y-6" : "translate-y-6"
                      }`
                }`}
              >
                <p className="flex items-center gap-3 mb-3 sm:mb-5 text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] text-yellow-600">
                  {String(i + 1).padStart(2, "0")}
                  {/* Was a rule: <span className="w-10 h-px bg-yellow-400" /> */}
                  <span aria-hidden="true">·</span>
                  {chapter.service ? chapter.service.title : chapter.name}
                </p>
                <h3 className="text-2xl sm:text-3xl lg:text-5xl [@media(max-height:800px)]:lg:text-4xl font-bold leading-[1.05] tracking-tight text-slate-900">
                  {chapter.title}
                </h3>
                <p className="mt-2 sm:mt-5 text-sm sm:text-lg text-slate-600 max-w-xl [@media(max-height:600px)]:hidden">
                  {chapter.description}
                </p>
                {/* An aligned checklist reads better than pills of uneven width */}
                <ul className="mt-4 sm:mt-7 grid sm:grid-cols-2 gap-x-6 max-w-xl max-lg:hidden [@media(max-height:800px)]:hidden">
                  {chapter.items.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 border-t border-slate-200 py-2 sm:py-3 text-xs sm:text-sm font-medium leading-snug text-slate-700"
                    >
                      <span aria-hidden="true" className="flex shrink-0 items-center justify-center w-4 h-4 rounded-full bg-[#ffd94f] text-[10px] font-black text-[#111110]">
                        ✓
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
                {/* Actions sit under the list, in one row with the button first */}
                <div className="mt-3 sm:mt-7 flex flex-wrap items-center gap-x-7 gap-y-3">
                  {i === LAST && (
                    <button
                      type="button"
                      onClick={goToContact}
                      tabIndex={i === active ? 0 : -1}
                      className="rounded-full bg-yellow-500 px-7 py-3 text-sm sm:text-base font-bold text-[#111110] cursor-pointer hover:bg-yellow-400 focus-visible:ring-4 focus-visible:ring-yellow-300"
                    >
                      Start your story
                    </button>
                  )}
                  {chapter.service && (
                    <a
                      href={`#${chapter.service.id}`}
                      tabIndex={i === active ? 0 : -1}
                      className="text-sm font-semibold text-slate-900 hover:text-yellow-600"
                    >
                      See what's included →
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ol>

          {/* The drawing takes only the space the words leave, so it can never cover them */}
          <div className="min-h-0 min-w-0 flex items-center justify-center [container-type:size]">
          <div className="w-[min(100cqw,calc((100cqh_-_2rem)*4/3))]">
            <div className="relative">
              <motion.div style={{ opacity: modelOpacity }}>
                <BuildStage progress={progress} />
              </motion.div>
              <motion.div
                style={{ opacity: deviceOpacity, scale: deviceScale }}
                className="absolute inset-0 pointer-events-none"
              >
                <LaunchDevices phoneY={phoneY} />
              </motion.div>
            </div>
            <p className="mt-2 text-center text-xs text-slate-500">
              An example story, not a client.{" "}
              <button
                type="button"
                onClick={goToContact}
                className="underline cursor-pointer hover:text-slate-900"
              >
                Skip to contact
              </button>
            </p>
          </div>
          </div>
        </div>

        {/* Where you are */}
        <div
          aria-hidden="true"
          className="w-full max-w-7xl mx-auto px-6 mt-3 pr-24 sm:pr-6 grid grid-cols-5 gap-1 sm:gap-2"
        >
          {CHAPTERS.map((chapter, i) => (
            <div key={chapter.name}>
              <div
                className="h-1 rounded-full transition-colors bg-slate-200"
                style={i <= active ? { background: ACCENTS[i] } : undefined}
              />
              <p
                className={`hidden sm:block mt-2 text-xs font-semibold ${
                  i === active ? "text-slate-900" : "text-slate-500"
                }`}
              >
                {chapter.name}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhatWeDoSection;
