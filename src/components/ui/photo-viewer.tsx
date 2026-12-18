"use client";
import { useRef, useState } from "react";
export function PhotoViewer({
  src,
  alt,
  onStep,
}: {
  src: string;
  alt: string;
  onStep: (delta: number) => void;
}) {
  const origin = useRef({ x: 0, y: 0, d: 0, z: 1 }),
    [scale, zoom] = useState(1),
    [offset, move] = useState({ x: 0, y: 0 });
  const distance = (touches: React.TouchList) =>
    touches.length < 2
      ? 0
      : Math.hypot(
          touches[0].clientX - touches[1].clientX,
          touches[0].clientY - touches[1].clientY,
        );
  function clear() {
    zoom(1);
    move({ x: 0, y: 0 });
  }
  return (
    <div
      className="overflow-hidden touch-none select-none h-[58dvh] w-full"
      tabIndex={0}
      onDoubleClick={() => (scale > 1 ? clear() : zoom(2))}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          clear();
          onStep(e.key === "ArrowRight" ? 1 : -1);
        }
        if (e.key === "Escape") clear();
      }}
      onTouchStart={(e) =>
        (origin.current = {
          x: e.touches[0].clientX - offset.x,
          y: e.touches[0].clientY - offset.y,
          d: distance(e.touches),
          z: scale,
        })
      }
      onTouchMove={(e) => {
        const { x, y, d, z } = origin.current;
        if (e.touches.length === 2 && d)
          zoom(Math.max(1, Math.min(5, (z * distance(e.touches)) / d)));
        else if (!d) {
          const clamp = (n: number, size: number) =>
            Math.max(
              (-size * (scale - 1)) / 2,
              Math.min((size * (scale - 1)) / 2, n),
            );
          move({
            x:
              scale > 1
                ? clamp(e.touches[0].clientX - x, e.currentTarget.clientWidth)
                : e.touches[0].clientX - x,
            y: clamp(e.touches[0].clientY - y, e.currentTarget.clientHeight),
          });
        }
      }}
      onTouchEnd={(e) => {
        if (e.touches.length) return;
        if (scale === 1) {
          if (!origin.current.d && Math.abs(offset.x) > 80)
            onStep(-Math.sign(offset.x));
          clear();
        }
      }}
      onTouchCancel={clear}
    >
      <img
        draggable={false}
        className="size-full object-contain"
        src={src}
        alt={alt}
        style={{ translate: offset.x + "px " + offset.y + "px", scale }}
      />
    </div>
  );
}
