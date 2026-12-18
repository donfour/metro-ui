"use client";
import { useRef, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils";
type TileProps = ComponentProps<"button"> & {
  size?: "small" | "medium" | "wide";
  label?: ReactNode;
  count?: number;
};
export function LiveTile({
  size = "medium",
  label,
  count,
  children,
  className,
  onPointerDown,
  onPointerUp,
  onPointerLeave,
  onPointerCancel,
  onPointerMove,
  ...props
}: TileProps) {
  const down = useRef<{ x: number; y: number; effect: Animation } | null>(null);
  function release(el: HTMLButtonElement, cancel = false) {
    if (!down.current) return;
    const frame = getComputedStyle(el).transform;
    down.current.effect.cancel();
    down.current = null;
    el.animate([{ transform: frame }, { transform: "none" }], {
      duration: 100,
      delay: cancel ? 0 : 200,
      fill: "backwards",
    });
  }
  return (
    <button
      type="button"
      data-metro-item
      onPointerDown={(e) => {
        onPointerDown?.(e);
        if (
          e.defaultPrevented ||
          !e.isPrimary ||
          e.button !== 0 ||
          !e.currentTarget.animate ||
          matchMedia("(prefers-reduced-motion: reduce)").matches
        )
          return;
        down.current?.effect.cancel();
        const rect = e.currentTarget.getBoundingClientRect();
        const x = (2 * (e.clientX - rect.left)) / rect.width - 1;
        const y = (2 * (e.clientY - rect.top)) / rect.height - 1;
        const depth = 25 * (1 - Math.min(1, Math.hypot(x, y)));
        const transform =
          "perspective(1000px) translateZ(" +
          -depth +
          "px) rotateX(" +
          -y * 0.21 +
          "rad) rotateY(" +
          x * 0.21 +
          "rad)";
        const effect = e.currentTarget.animate([{ transform }, { transform }], {
          duration: 1,
          fill: "both",
        });
        down.current = { x: e.clientX, y: e.clientY, effect };
      }}
      onPointerMove={(e) => {
        onPointerMove?.(e);
        if (
          down.current &&
          Math.hypot(e.clientX - down.current.x, e.clientY - down.current.y) >
            12
        )
          release(e.currentTarget, true);
      }}
      onPointerUp={(e) => {
        onPointerUp?.(e);
        release(e.currentTarget);
      }}
      onPointerLeave={(e) => {
        onPointerLeave?.(e);
        release(e.currentTarget, true);
      }}
      onPointerCancel={(e) => {
        onPointerCancel?.(e);
        release(e.currentTarget, true);
      }}
      className={cn(
        "relative isolate flex w-full cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-none bg-[var(--metro-accent,#1ba1e2)] text-white hover:brightness-110 motion-safe:transition-[filter] focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-50",
        size === "wide" ? "aspect-[2.05] col-span-2" : "aspect-square",
        className,
      )}
      {...props}
    >
      {children}
      {count != null && (
        <span className="text-4xl font-light tabular-nums">{count}</span>
      )}
      {label && size !== "small" && (
        <span className="absolute bottom-[.4em] left-[.7em] font-medium leading-tight">
          {label}
        </span>
      )}
    </button>
  );
}
