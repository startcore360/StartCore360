import { useEffect, useRef } from "react";
import { Drift } from "./Parallax";

const Ring = () => <span className="block w-full h-full rounded-full border-2 border-yellow-500" />;
const Dot = () => <span className="block w-full h-full rounded-full bg-yellow-500" />;
const Square = () => <span className="block w-full h-full rounded-[4px] border-2 border-yellow-500 rotate-45" />;
const Plus = () => (
  <svg viewBox="0 0 16 16" className="w-full h-full text-yellow-500">
    <path d="M8 1v14M1 8h14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
  </svg>
);

/* Scattered on purpose. Any shape that would touch text fades out until it is clear. */
const NEAR = [
  { Shape: Ring, place: "left-[4%] top-[22%] w-4 h-4 sm:w-7 sm:h-7" },
  { Shape: Plus, place: "right-[7%] top-[30%] w-3 h-3 sm:w-5 sm:h-5" },
  { Shape: Dot, place: "right-[14%] bottom-[16%] w-2 h-2 sm:w-3 sm:h-3" },
  { Shape: Square, place: "left-[17%] bottom-[9%] w-2.5 h-2.5 sm:w-4 sm:h-4" },
];
const FAR = [
  { Shape: Square, place: "right-[19%] top-[12%] w-2.5 h-2.5 sm:w-4 sm:h-4" },
  { Shape: Dot, place: "left-[11%] top-[52%] w-1.5 h-1.5 sm:w-2 sm:h-2" },
  { Shape: Plus, place: "left-[7%] bottom-[30%] w-2.5 h-2.5 sm:w-4 sm:h-4" },
  { Shape: Ring, place: "right-[4%] top-[64%] w-3 h-3 sm:w-4 sm:h-4" },
  { Shape: Dot, place: "left-[24%] top-[9%] w-2 h-2" },
];

/* Where the words, fields and pictures of a section currently are */
const contentBoxes = (section, skip) => {
  const boxes = [];
  const range = document.createRange();
  const walker = document.createTreeWalker(section, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (skip.contains(node) || !node.textContent.trim()) continue;
    range.selectNodeContents(node);
    boxes.push(...range.getClientRects());
  }
  section.querySelectorAll("button, input, textarea, select, img, a.rounded-full").forEach((el) => {
    if (!skip.contains(el)) boxes.push(el.getBoundingClientRect());
  });
  return boxes;
};

const useClearOfText = (ref) => {
  useEffect(() => {
    const root = ref.current;
    const section = root?.closest("section") || root?.parentElement;
    if (!section) return undefined;

    const GAP = 12;
    let timer;
    const check = () => {
      const boxes = contentBoxes(section, root);
      root.querySelectorAll(".shape-float").forEach((shape) => {
        const s = shape.getBoundingClientRect();
        const touching = boxes.some(
          (b) =>
            s.left < b.right + GAP &&
            s.right > b.left - GAP &&
            s.top < b.bottom + GAP &&
            s.bottom > b.top - GAP
        );
        shape.style.opacity = touching ? "0" : "";
      });
    };

    // Only look while the section is on screen
    const observer = new IntersectionObserver(([entry]) => {
      clearInterval(timer);
      if (entry.isIntersecting) {
        check();
        timer = setInterval(check, 200);
      }
    });
    observer.observe(section);

    return () => {
      clearInterval(timer);
      observer.disconnect();
    };
  }, [ref]);
};

const Layer = ({ shapes, distance, look }) => (
  <Drift distance={distance} reserve={false} className="absolute inset-0" innerClassName="relative h-full">
    {shapes.map((item, i) => (
      <span
        key={item.place}
        className={`shape-float absolute transition-opacity duration-200 ${item.place} ${look}`}
        style={{ animationDelay: `${-i * 1.7}s` }}
      >
        <item.Shape />
      </span>
    ))}
  </Drift>
);

/* The section using this must be `relative` */
const Shapes = () => {
  const ref = useRef(null);
  useClearOfText(ref);

  return (
    <div ref={ref} aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none">
      <Layer shapes={FAR} distance={50} look="opacity-40" />
      <Layer shapes={NEAR} distance={140} look="opacity-80" />
    </div>
  );
};

export default Shapes;
