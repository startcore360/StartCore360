import { useId } from "react";
import { motion } from "framer-motion";
import logo from "../assets/Logo/logo.webp";

/*
  The finished result: the example website on a laptop and a phone.
  Sizes are in cqw so each device scales as one object. Screen colours are
  fixed, because a real screen does not change with the page theme.
*/

const u = (n) => `${n}cqw`;
const INK = "#111110";
const GOLD = "#ffd94f";
const MUTED = "#6e6e68";
const LINE = "#e5e5e0";

const Loaf = ({ width = "70%" }) => {
  const crust = useId();

  return (
    <svg viewBox="0 0 100 70" style={{ width, filter: "drop-shadow(0 4px 4px rgb(0 0 0 / 0.35))" }} aria-hidden="true">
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

const Mark = ({ size }) => (
  <span
    style={{ width: u(size), height: u(size), fontSize: u(size * 0.55), background: GOLD, color: INK }}
    className="shrink-0 rounded-full flex items-center justify-center font-black"
  >
    M
  </span>
);

const PRODUCTS = ["Sourdough", "Rye loaf", "Focaccia"];

/* ---------- Laptop screens ---------- */

const SiteScreen = () => (
  <div style={{ padding: `${u(2.5)} ${u(4)}` }} className="h-full flex flex-col">
    <div className="flex items-center justify-between">
      <span style={{ gap: u(1.2), fontSize: u(2.2) }} className="flex items-center font-black">
        <Mark size={4} /> Morrow Bakes
      </span>
      <span style={{ gap: u(2.5), fontSize: u(1.6), color: MUTED }} className="flex font-semibold">
        <span>Shop</span><span>Our story</span><span>Visit</span><span>Contact</span>
      </span>
      <span style={{ fontSize: u(1.5), padding: `${u(0.8)} ${u(2)}`, background: INK, color: "#fff" }} className="rounded-full font-bold">
        Basket (2)
      </span>
    </div>
    <div style={{ gap: u(3), marginTop: u(2.5) }} className="flex-1 min-h-0 grid grid-cols-[3fr_2fr]">
      <div className="flex flex-col justify-center">
        <p style={{ fontSize: u(5.2) }} className="font-black leading-[1.05] tracking-tight">Fresh bread, at your door.</p>
        <p style={{ fontSize: u(1.8), marginTop: u(1.2), color: MUTED }}>Baked each morning in small batches.</p>
        <span style={{ fontSize: u(1.8), marginTop: u(2), padding: `${u(1.1)} ${u(3)}`, background: GOLD }} className="self-start rounded-full font-bold">
          Order now
        </span>
      </div>
      <div style={{ borderRadius: u(1.8), background: "radial-gradient(120% 90% at 50% 20%,#4a3b22,#17130d 60%,#0c0b09)" }} className="relative overflow-hidden flex flex-col items-center justify-center">
        <Loaf width="78%" />
        <span style={{ width: "82%", height: u(1.6), marginTop: u(-0.6), background: "linear-gradient(#a9713a,#5e3a17)" }} className="rounded-full shadow-xl" />
        <span style={{ top: u(1.4), left: u(1.4), fontSize: u(1.4), padding: `${u(0.5)} ${u(1.4)}`, background: GOLD, color: INK }} className="absolute rounded-full font-bold">
          Fresh today
        </span>
      </div>
    </div>
    <div style={{ gap: u(2), marginTop: u(2.5) }} className="grid grid-cols-3">
      {PRODUCTS.map((name) => (
        <div key={name} style={{ borderRadius: u(1.4), background: "#fff8db", padding: u(1.4), gap: u(1.4) }} className="flex items-center">
          <Loaf width={u(7)} />
          <p style={{ fontSize: u(1.7) }} className="font-bold">{name}</p>
        </div>
      ))}
    </div>
  </div>
);

const NOTICES = [
  ["New order", "2 sourdough, Saturday"],
  ["New message", "Do you deliver nearby?"],
  ["Social", "Your first post is live"],
  ["Search", "Found for “bakery near me”"],
];

const PhoneScreen = () => (
  <div style={{ padding: `${u(3)} ${u(6)} ${u(6)}`, gap: u(3.5) }} className="h-full flex flex-col">
    <p style={{ fontSize: u(6.4), gap: u(2.5) }} className="flex items-center font-black">
      <Mark size={10} /> Morrow Bakes
    </p>
    {NOTICES.map(([title, text], i) => (
      <motion.div
        key={title}
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 + i * 0.2 }}
        style={{ padding: u(4), borderRadius: u(5), border: `1px solid ${LINE}`, borderLeft: `${u(2)} solid ${GOLD}` }}
      >
        <p style={{ fontSize: u(6) }} className="font-black">{title}</p>
        <p style={{ fontSize: u(5.2), color: MUTED }}>{text}</p>
      </motion.div>
    ))}
    <span style={{ fontSize: u(6), padding: u(4), background: INK }} className="mt-auto rounded-full text-center font-bold text-[#fff]">
      View all orders
    </span>
  </div>
);

const Phone = ({ className = "" }) => (
  <div
    style={{ containerType: "inline-size" }}
    className={`aspect-[9/19] ${className}`}
  >
    {/* Metal edge, glass bezel, then the screen */}
    <div
      style={{ borderRadius: u(17), padding: u(1.4), background: "linear-gradient(135deg,#8b8b86,#2b2b29 30%,#1a1a19 70%,#77776f)" }}
      className="relative h-full shadow-2xl"
    >
      <span style={{ left: u(-1.2), top: "22%", width: u(1.4), height: "9%", background: "#4a4a46" }} className="absolute rounded-l" />
      <span style={{ right: u(-1.2), top: "28%", width: u(1.4), height: "14%", background: "#4a4a46" }} className="absolute rounded-r" />
      <div style={{ borderRadius: u(15.8), padding: u(2.6), background: "#050505" }} className="h-full">
        <div style={{ borderRadius: u(13.5), color: INK }} className="relative h-full overflow-hidden bg-[#fff] flex flex-col">
          <div style={{ fontSize: u(5), padding: `${u(3.5)} ${u(8)} 0` }} className="flex justify-between font-bold">
            <span>9:41</span>
            <span>5G ▮</span>
          </div>
          <span style={{ top: u(3), width: u(30), height: u(8), background: "#050505" }} className="absolute left-1/2 -translate-x-1/2 rounded-full" />
          <div style={{ marginTop: u(4) }} className="flex-1 min-h-0">
            <PhoneScreen />
          </div>
          <span style={{ width: u(34), height: u(1.4), background: INK, marginBottom: u(2.5) }} className="self-center rounded-full" />
        </div>
      </div>
    </div>
  </div>
);

/* ---------- Laptop ---------- */

const Laptop = () => (
  <div style={{ containerType: "inline-size" }} className="relative w-full">
    <div
      style={{ marginInline: "7%", borderRadius: `${u(2.4)} ${u(2.4)} ${u(0.6)} ${u(0.6)}`, padding: `${u(1.8)} ${u(1.3)} 0`, background: "#0a0a0a", border: "1px solid #6b6b65" }}
      className="relative shadow-2xl"
    >
      <span style={{ top: u(0.6), width: u(0.7), height: u(0.7), background: "#2f3a4a" }} className="absolute left-1/2 -translate-x-1/2 rounded-full" />
      {/* Its own container, so screen content sizes to the screen */}
      <div style={{ containerType: "inline-size", borderRadius: u(0.5), color: INK }} className="relative aspect-[16/10] overflow-hidden bg-[#fff]">
        <SiteScreen />
        <span className="absolute inset-0 pointer-events-none" style={{ background: "linear-gradient(115deg,rgb(255 255 255 / 0.18),transparent 32%)" }} />
      </div>
      {/* Who built it */}
      <p style={{ height: u(3.6), gap: u(0.9), fontSize: u(1.5) }} className="flex items-center justify-center font-semibold text-[#d9d9d2]">
        <img src={logo} alt="" style={{ width: u(2.6), height: u(2.6) }} className="rounded-full bg-[#fff]" />
        Built by Start Core 360
      </p>
    </div>
    <div style={{ height: u(2.6), borderRadius: `${u(0.4)} ${u(0.4)} ${u(2.4)} ${u(2.4)}`, background: "linear-gradient(#e2e2dd,#a9a9a3 45%,#5f5f5a)" }} className="relative shadow-xl">
      <span style={{ width: "15%", height: u(1), background: "#80807a", borderRadius: `0 0 ${u(1)} ${u(1)}` }} className="absolute top-0 left-1/2 -translate-x-1/2" />
    </div>
    <div style={{ height: u(3.5), marginInline: "3%", background: "radial-gradient(50% 100% at 50% 0,rgb(0 0 0 / 0.4),transparent)" }} />
  </div>
);

const LaunchDevices = ({ phoneY }) => (
  <div
    role="img"
    aria-label="The finished bakery website on a laptop and a phone, with a new order and a new message"
    className="relative w-full h-full"
  >
    <span className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(closest-side,rgb(255 217 79 / 0.3),transparent)" }} />
    <div className="absolute -left-[2%] top-[4%] w-[96%]">
      <Laptop />
    </div>
    <motion.div style={{ y: phoneY }} className="absolute right-0 bottom-[3%] w-[21%]">
      <Phone />
    </motion.div>
  </div>
);

export default LaunchDevices;
