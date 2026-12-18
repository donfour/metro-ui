"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";

// First FlipTile variant and the separate photo strip / People timing tracks.
export function TileFlip({
  frames,
  paused = false,
  onAdvance,
  kind = "flip",
  interval = [6000, 10000],
}: {
  frames: ReactNode[];
  paused?: boolean;
  /** Let a parent coordinate the next pair of frames across multiple cells. */
  onAdvance?: () => void;
  kind?: "flip" | "cycle" | "people";
  interval?: [number, number];
}) {
  const [index, set] = useState(0),
    root = useRef<HTMLSpanElement>(null);
  const [min, max] = interval;
  useEffect(() => {
    const box = root.current!;
    if (paused || frames.length < 2) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false,
      disposed = false,
      timer = 0,
      animations: Animation[] = [];
    function halt() {
      clearTimeout(timer);
      animations.forEach((a) => a.cancel());
      animations = [];
    }
    function schedule() {
      halt();
      if (
        disposed ||
        !visible ||
        motion.matches ||
        document.hidden ||
        box.closest("[inert]")
      )
        return;
      timer = window.setTimeout(
        () => {
          const [a, b] = Array.from(box.children);
          if (!a || !b || box.closest("[inert]")) return;
          const vertical = Math.random() < 0.5;
          const cell = kind === "people",
            duration =
              kind === "cycle" ? 1200 : cell ? (vertical ? 500 : 1000) : 750;
          const axis = cell && vertical ? "Y" : "X";
          animations = [a, b].map((el, i) => {
            const keys = Array.from({ length: 96 }, (_, n) => {
              const t = n / 95,
                swap = cell ? 0.12 : 1 / 3;
              if (kind === "cycle")
                return {
                  transform: "translateY(" + (i - t) * 100 + "%)",
                  opacity: 1,
                };
              const p = i
                ? Math.max(0, (t - swap) / (1 - swap))
                : Math.min(1, t / swap);
              const angle = i
                ? (-(cell ? 180 : 90) * (150 ** (1 - p) - 1)) / 149
                : (90 * (10 ** p - 1)) / 9;
              return {
                opacity: Number(i ? t >= swap : t < swap),
                transform:
                  "perspective(" +
                  (cell ? 300 : 800) +
                  "px) rotate" +
                  axis +
                  "(" +
                  angle +
                  "deg)",
              };
            });
            return el.animate(keys, {
              duration,
              fill: "both",
              easing: kind === "cycle" ? "cubic-bezier(.45,0,.2,1)" : "linear",
            });
          });
          animations[0].onfinish = () => {
            if (disposed) return;
            if (onAdvance) onAdvance();
            else set((n) => n + 1);
          };
        },
        min + Math.random() * (max - min),
      );
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    const pane = box.closest("[data-metro-pane]");
    const watcher = new MutationObserver(schedule);
    if (pane)
      watcher.observe(pane, { attributes: true, attributeFilter: ["inert"] });
    observer.observe(box);
    motion.addEventListener("change", schedule);
    document.addEventListener("visibilitychange", schedule);
    return () => {
      disposed = true;
      halt();
      watcher.disconnect();
      observer.disconnect();
      motion.removeEventListener("change", schedule);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [min, max, paused, kind, index, frames.length, onAdvance]);
  return (
    <span ref={root} className="relative block size-full overflow-hidden">
      {[0, 1].map((i) => (
        <span
          key={i}
          aria-hidden={!!i}
          className="absolute inset-0 grid place-items-center"
          style={{ opacity: 1 - i }}
        >
          {frames[(index + i) % frames.length]}
        </span>
      ))}
    </span>
  );
}
