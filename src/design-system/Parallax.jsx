import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";

/*
  Scroll progress with a little weight, so movement glides instead of jumping
  with each notch of a mouse wheel.
*/
const useSmoothScroll = (ref, offset) => {
  const { scrollYProgress } = useScroll({ target: ref, offset });
  return useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 28,
    mass: 0.4,
    restDelta: 0.0005,
  });
};

/* 1 as an element enters the screen, -1 as it leaves; 0 with reduced motion */
const useTravel = (ref) => {
  const reduceMotion = useReducedMotion();
  const progress = useSmoothScroll(ref, ["start end", "end start"]);
  return useTransform(progress, (v) => (reduceMotion ? 0 : 1 - v * 2));
};

/*
  Moves its content a little faster (positive) or slower (negative).
  By default it keeps that much empty space around itself, so the moving
  content can never run into its neighbours.
*/
export const Drift = ({
  distance = 30,
  className = "",
  innerClassName = "",
  reserve = true,
  children,
}) => {
  const ref = useRef(null);
  const travel = useTravel(ref);
  const y = useTransform(travel, (t) => t * distance);

  return (
    <div
      ref={ref}
      className={className}
      style={reserve ? { paddingBlock: Math.abs(distance) } : undefined}
    >
      <motion.div style={{ y }} className={innerClassName}>
        {children}
      </motion.div>
    </div>
  );
};

/*
  A large faded word that only slides sideways. The cards that follow (which
  must be `relative z-10`) sit over its lower half, and rise up onto it from
  below as they scroll in. Once covered, the word fades away.
*/
export const Watermark = ({ text, className = "" }) => {
  const ref = useRef(null);
  const travel = useTravel(ref);
  const x = useTransform(travel, (t) => `${t * 12}vw`);
  // Gone by the time it is a quarter of the way down the screen
  const progress = useSmoothScroll(ref, ["start 55%", "start 25%"]);
  const reduceMotion = useReducedMotion();
  const opacity = useTransform(progress, (v) => (reduceMotion ? 1 : 1 - v));

  return (
    <motion.div
      ref={ref}
      style={{ opacity }}
      aria-hidden="true"
      className={`relative z-0 w-full -mb-[calc(clamp(3.5rem,14vw,12rem)*0.45)] pointer-events-none select-none ${className}`}
    >
      <motion.p
        style={{ x }}
        className="whitespace-nowrap text-center text-[clamp(3.5rem,14vw,12rem)] font-black uppercase leading-none tracking-tighter parallax-word"
      >
        {text}
      </motion.p>
    </motion.div>
  );
};

/*
  A card that rises into place as it scrolls in. Each later card starts a little
  lower than the one before, so they can never ride over each other.
*/
export const Rise = ({ index = 0, className = "", children }) => {
  const ref = useRef(null);
  const reduceMotion = useReducedMotion();
  const progress = useSmoothScroll(ref, ["start end", "start 55%"]);
  const y = useTransform(progress, (v) =>
    reduceMotion ? 0 : (1 - v) * (100 + index * 24)
  );

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y }} className="h-full">
        {children}
      </motion.div>
    </div>
  );
};
