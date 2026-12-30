import { useEffect, useId } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import logo from "../assets/Logo/logo.webp";

/*
  An example startup built in 3D layers. It starts as a tilted sketch; brand and
  content float in from above, settle into one site, then channels and growth
  arrive around it. Sizes are in cqw so the whole stage scales as one picture.
*/

const PHONE = typeof window !== "undefined" && window.innerWidth < 768;
const TILT = PHONE ? 0.45 : 1;

const size = (n) => `${n}cqw`;

/* One sheet of the stack. It drops from `depth` into place between from and to */
const Sheet = ({ progress, from, to, depth, className = "", style, children }) => {
  const opacity = useTransform(progress, [from, from + (to - from) / 2], [0, 1]);
  const z = useTransform(progress, [from, to], [depth * TILT, 0]);

  return (
    <motion.div style={{ ...style, opacity, z }} className={`absolute ${className}`}>
      {children}
    </motion.div>
  );
};

const Floating = ({ progress, fade, from, place, x, depth, title, children }) => {
  const arrived = useTransform(progress, [from, from + 0.35], [0, 1]);
  const opacity = useTransform(() => arrived.get() * fade.get());
  const moveX = useTransform(progress, [from, from + 0.5], [x, 0]);
  const z = useTransform(progress, [from, from + 0.5], [0, depth * TILT]);

  return (
    <motion.div
      style={{ ...place, opacity, x: moveX, z, padding: size(2), borderRadius: size(2) }}
      className="absolute bg-white border border-slate-200 shadow-[0_24px_48px_-12px_rgba(0,0,0,0.45)]"
    >
      <p style={{ fontSize: size(2.3) }} className="font-bold text-slate-900">
        {title}
      </p>
      {children}
    </motion.div>
  );
};

/* Layout of the page, shared by the sketch so both line up exactly */
const AREA = {
  nav: { left: "6%", top: "6%", width: "88%", height: "9%" },
  head: { left: "6%", top: "23%", width: "50%", height: "34%" },
  art: { left: "61%", top: "21%", width: "33%", height: "38%" },
};
const CARD_LEFT = ["6%", "36%", "66%"];
const PRODUCTS = [
  { name: "Sourdough", tint: "rgb(255 217 79 / 0.16)" },
  { name: "Rye loaf", tint: "rgb(255 217 79 / 0.16)" },
  { name: "Focaccia", tint: "rgb(255 217 79 / 0.16)" },
];

const Loaf = ({ width = "70%" }) => {
  const crust = useId();

  return (
    <svg viewBox="0 0 100 70" style={{ width, filter: "drop-shadow(0 3px 3px rgb(0 0 0 / 0.3))" }} aria-hidden="true">
      <defs>
        <radialGradient id={crust} cx="0.4" cy="0.2" r="0.9">
          <stop offset="0" stopColor="#ffe08a" />
          <stop offset="0.55" stopColor="#e0a02f" />
          <stop offset="1" stopColor="#8f5414" />
        </radialGradient>
      </defs>
      <path d="M10 42c0-22 18-32 40-32s40 10 40 32v12a8 8 0 01-8 8H18a8 8 0 01-8-8z" fill={`url(#${crust})`} />
      <path d="M32 19l8 17M50 15l8 19M68 19l7 15" stroke="#fff0c2" strokeWidth="4.5" strokeLinecap="round" />
    </svg>
  );
};

/* The opening chapter: praise and questions with nowhere to go */
const NOTES = [
  { text: "This bread is amazing!", place: { left: "4%", top: "10%" }, tilt: -6, drift: -140, color: "#f7c92b" },
  { text: "Do you sell it?", place: { right: "6%", top: "24%" }, tilt: 5, drift: 150, color: "#f7c92b" },
  { text: "Where can I order?", place: { left: "14%", top: "52%" }, tilt: 3, drift: -110, color: "#ffd94f" },
  { text: "Are you online?", place: { right: "12%", bottom: "8%" }, tilt: -4, drift: 120, color: "#f7c92b" },
];

const Note = ({ progress, note }) => {
  const opacity = useTransform(progress, [-0.6, -0.15], [1, 0]);
  const x = useTransform(progress, [-1, 0], [0, note.drift]);
  const y = useTransform(progress, [-1, 0], [0, -60]);

  return (
    <motion.p
      style={{ ...note.place, opacity, x, y, rotate: note.tilt, fontSize: size(3.4), padding: `${size(2.2)} ${size(3.4)}`, borderRadius: size(3), borderLeft: `${size(1)} solid ${note.color}` }}
      className="absolute bg-white border border-slate-200 shadow-xl font-semibold text-slate-900"
    >
      {note.text}
    </motion.p>
  );
};

/* Opening day: orders arrive one after another */
const ORDERS = ["New order: 2 sourdough", "New order: 1 rye loaf", "New order: focaccia"];

const Order = ({ progress, index, text }) => {
  const from = 3.55 + index * 0.15;
  const opacity = useTransform(progress, [from, from + 0.2, 4.4, 4.75], [0, 1, 1, 0]);
  const y = useTransform(progress, [from, from + 0.3], [70, 0]);

  return (
    <motion.p
      style={{ opacity, y, z: 200 * TILT, top: `${18 + index * 13}%`, fontSize: size(2.6), padding: `${size(1.6)} ${size(2.6)}`, borderRadius: size(2) }}
      className="keep-colors absolute left-[72%] whitespace-nowrap bg-slate-900 text-white font-semibold shadow-2xl border border-yellow-400"
    >
      {text}
    </motion.p>
  );
};

const BuildStage = ({ progress }) => {
  const reduceMotion = useReducedMotion();
  const mouseX = useSpring(useMotionValue(0), { stiffness: 70, damping: 18 });
  const mouseY = useSpring(useMotionValue(0), { stiffness: 70, damping: 18 });

  // The model leans slightly towards the mouse. Touch screens have none.
  useEffect(() => {
    if (reduceMotion || !window.matchMedia("(pointer: fine)").matches) return;
    const move = (e) => {
      mouseX.set((e.clientX / window.innerWidth - 0.5) * 9);
      mouseY.set((0.5 - e.clientY / window.innerHeight) * 6);
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, [reduceMotion, mouseX, mouseY]);

  // Tilted while in pieces, facing the visitor once the site is assembled
  const rotateX = useTransform(progress, [0, 2, 3, 4, 5], [24, 2, 6, 4, 0].map((v) => v * TILT));
  const rotateY = useTransform(progress, [0, 2, 3, 4, 5], [-30, -10, -15, -9, 0].map((v) => v * TILT));
  const sketch = useTransform(progress, [1.3, 1.9], [1, 0]);
  const growth = useTransform(progress, [3.45, 4], [0, 1]);
  const page = useTransform(progress, [-0.6, -0.1], [0, 1]);
  const channels = useTransform(progress, [4.4, 4.8], [1, 0]);
  const scale = useTransform(progress, [1.9, 2.4, 4.4, 5], [1, 0.82, 0.82, 1.08]);

  return (
    <div
      role="img"
      aria-label="An example story: a home baker is asked where to order, then gets a plan, a brand, a website, online channels and first orders"
      style={{ containerType: "inline-size", perspective: 1400 }}
      className="relative w-full aspect-[4/3]"
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{ background: "radial-gradient(closest-side,rgb(255 217 79 / 0.22),transparent)" }}
      />

      {NOTES.map((note) => (
        <Note key={note.text} progress={progress} note={note} />
      ))}

      <motion.div style={{ rotateX: mouseY, rotateY: mouseX, transformStyle: "preserve-3d" }} className="absolute inset-0">
      <motion.div
        style={{ scale, rotateX, rotateY, transformStyle: "preserve-3d", left: "9%", top: "8%", width: "82%", height: "80%" }}
        className="absolute"
      >
        {/* The page itself */}
        <motion.div
          style={{ borderRadius: size(2.5), opacity: page }}
          className="absolute inset-0 bg-white border border-slate-200 shadow-[0_2px_0_rgba(255,255,255,0.08)_inset,0_50px_90px_-20px_rgba(0,0,0,0.55),0_18px_30px_-12px_rgba(0,0,0,0.3)]"
        />
        <motion.div
          style={{ opacity: page, top: "-7%", height: "8%", borderRadius: `${size(2.5)} ${size(2.5)} 0 0`, gap: size(1), paddingInline: size(2) }}
          className="keep-colors absolute inset-x-0 flex items-center bg-slate-900"
        >
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
            <span key={c} style={{ width: size(1.3), height: size(1.3), background: c }} className="rounded-full" />
          ))}
          <span style={{ fontSize: size(1.6), marginLeft: size(2), padding: `0 ${size(3)}` }} className="rounded-full bg-white/10 text-slate-300">
            morrowbakes.example
          </span>
          {/* Who built it */}
          <span style={{ fontSize: size(1.6), gap: size(0.8) }} className="ml-auto flex items-center font-semibold text-white">
            <img src={logo} alt="" style={{ width: size(3), height: size(3) }} className="rounded-full bg-[#fff]" />
            Built by Start Core 360
          </span>
        </motion.div>

        {/* 1. Sketch */}
        <motion.div style={{ opacity: sketch, z: 1 }} className="absolute inset-0">
          <motion.div style={{ opacity: page }} className="absolute inset-0">
          {[AREA.nav, AREA.head, AREA.art, ...CARD_LEFT.map((left) => ({ left, top: "65%", width: "28%", height: "29%" }))].map(
            (place, i) => (
              <div
                key={i}
                style={{ ...place, borderRadius: size(1.5) }}
                className="absolute bg-slate-100 border border-slate-200"
              />
            )
          )}
          </motion.div>
        </motion.div>

        {/* 2. Brand: name, mark, colours */}
        <Sheet progress={progress} from={0.3} to={1.4} depth={170} style={AREA.nav} className="flex items-center justify-between bg-white">
          <div style={{ gap: size(1.5) }} className="flex items-center">
            <span style={{ width: size(5), height: size(5), fontSize: size(2.8) }} className="rounded-full bg-yellow-500 flex items-center justify-center font-black text-[#111110]">
              M
            </span>
            <span style={{ fontSize: size(3) }} className="font-black tracking-tight text-slate-900">
              Morrow Bakes
            </span>
          </div>
          <div style={{ gap: size(2.5), fontSize: size(1.7) }} className="flex font-semibold text-slate-500">
            <span>Shop</span>
            <span>Our story</span>
            <span>Visit</span>
          </div>
          <div style={{ gap: size(1) }} className="flex">
            {["#111110", "#f7c92b", "#fde68a", "#94a3b8"].map((c) => (
              <span key={c} style={{ width: size(3), height: size(3), background: c }} className="rounded-full border border-slate-200" />
            ))}
          </div>
        </Sheet>

        <Sheet progress={progress} from={0.5} to={1.6} depth={120} style={AREA.head} className="flex flex-col justify-center">
          <p style={{ fontSize: size(5.4) }} className="font-black leading-[1.05] tracking-tight text-slate-900">
            Fresh bread, at your door.
          </p>
          <p style={{ fontSize: size(2.1), marginTop: size(1.5) }} className="text-slate-500">
            Baked each morning in small batches.
          </p>
          <span style={{ fontSize: size(2.1), marginTop: size(2), padding: `${size(1.2)} ${size(3)}` }} className="self-start rounded-full bg-yellow-500 font-bold text-[#111110]">
            Order now
          </span>
        </Sheet>

        {/* 3. Website: picture and products */}
        <Sheet progress={progress} from={1} to={2} depth={220} style={{ ...AREA.art, borderRadius: size(2) }} className="keep-colors bg-slate-900 border border-slate-700 flex items-center justify-center">
          <Loaf />
        </Sheet>
        {PRODUCTS.map(({ name, tint }, i) => (
          <Sheet
            key={name}
            progress={progress}
            from={1.2 + i * 0.15}
            to={2 + i * 0.05}
            depth={90 + i * 50}
            style={{ left: CARD_LEFT[i], top: "65%", width: "28%", height: "29%", borderRadius: size(1.5), background: tint }}
            className="flex flex-col items-center justify-center"
          >
            <Loaf width="45%" />
            <p style={{ fontSize: size(2.1), marginTop: size(1) }} className="font-semibold text-slate-900">
              {name}
            </p>
          </Sheet>
        ))}

        <motion.div
          aria-hidden="true"
          style={{ opacity: page, borderRadius: size(2.5), z: 2, background: "linear-gradient(115deg,rgb(255 255 255 / 0.12),transparent 38%)" }}
          className="absolute inset-0 pointer-events-none"
        />

        {/* 4. Presence */}
        <Floating progress={progress} fade={channels} from={2.2} x={-80} depth={90} title="Social" place={{ left: "-19%", top: "40%", width: "25%" }}>
          <div style={{ gap: size(0.8), marginTop: size(1) }} className="grid grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <span key={i} className={`aspect-square rounded-sm ${["bg-yellow-500", "bg-yellow-500", "bg-yellow-500"][i % 3]}`} />
            ))}
          </div>
        </Floating>
        <Floating progress={progress} fade={channels} from={2.4} x={80} depth={140} title="Search" place={{ right: "-9%", top: "-7%", width: "34%" }}>
          <p style={{ fontSize: size(1.9), marginTop: size(0.8) }} className="text-slate-600">
            “bakery near me”
          </p>
          <p style={{ fontSize: size(2.1) }} className="font-semibold text-slate-900">
            Morrow Bakes
          </p>
        </Floating>
        <Floating progress={progress} fade={channels} from={2.6} x={-80} depth={120} title="New message" place={{ left: "-8%", bottom: "-9%", width: "33%" }}>
          <p style={{ fontSize: size(1.9), marginTop: size(0.8) }} className="text-slate-600">
            Can I order for Saturday?
          </p>
        </Floating>

        {/* 5. Growth: a shape only, no made-up figures */}
        <Floating progress={progress} fade={channels} from={3.15} x={90} depth={170} title="Orders after launch" place={{ right: "-10%", bottom: "-8%", width: "42%" }}>
          <svg viewBox="0 0 160 70" style={{ marginTop: size(1) }} className="w-full" aria-hidden="true">
            <path d="M0 68H160" stroke="var(--color-slate-200)" strokeWidth="2" />
            <motion.path
              d="M4 60C32 58 46 46 68 44S104 36 122 22S146 10 156 6"
              fill="none"
              stroke="#f7c92b"
              strokeWidth="5"
              strokeLinecap="round"
              style={{ pathLength: growth }}
            />
          </svg>
        </Floating>
        {ORDERS.map((text, i) => (
          <Order key={text} progress={progress} index={i} text={text} />
        ))}
      </motion.div>
      </motion.div>
    </div>
  );
};

export default BuildStage;
