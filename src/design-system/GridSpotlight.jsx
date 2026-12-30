import { useEffect, useRef } from "react";

/* Turns the background boxes near the mouse yellow. Styles are in index.css.
   Touch screens have no pointer to follow, so they keep the plain grid. */
export default function GridSpotlight() {
  const ref = useRef(null);

  useEffect(() => {
    const move = (e) => {
      if (e.pointerType !== "mouse" || !ref.current) return;
      ref.current.style.setProperty("--x", `${e.clientX}px`);
      ref.current.style.setProperty("--y", `${e.clientY}px`);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  return <div ref={ref} className="grid-spotlight" aria-hidden="true" />;
}
