"use client";
import { useEffect, useRef } from "react";
export function ProgressRing({ label = "Loading" }: { label?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const dots = Array.from(ref.current!.children);
    const animations = dots.map((dot, i) =>
      dot.animate(
        [{ rotate: "0deg" }, { rotate: "360deg" }, { rotate: "720deg" }],
        {
          duration: 3000,
          delay: -i * 167,
          iterations: Infinity,
          easing: "ease-in-out",
        },
      ),
    );
    function update() {
      animations.forEach((a) => (media.matches ? a.pause() : a.play()));
    }
    update();
    media.addEventListener("change", update);
    return () => {
      media.removeEventListener("change", update);
      animations.forEach((a) => a.cancel());
    };
  }, []);
  return (
    <span
      ref={ref}
      role="status"
      aria-label={label}
      className="relative block size-12 text-[var(--metro-accent,#1ba1e2)]"
    >
      {[0, 1, 2, 3, 4].map((i) => (
        <span
          className="absolute inset-1"
          style={{ transform: "rotate(" + -22 * i + "deg)" }}
          key={i}
        >
          <span className="block mx-auto size-1.5 bg-current rounded-full" />
        </span>
      ))}
    </span>
  );
}
