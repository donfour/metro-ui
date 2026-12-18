"use client";
import { useRef, type ReactNode } from "react";
export function LockScreen({
  background,
  now,
  onUnlock,
  children,
  autoFocus = false,
}: {
  background: string;
  now: Date;
  onUnlock: () => void;
  children?: ReactNode;
  autoFocus?: boolean;
}) {
  const origin = useRef(0);
  return (
    <button
      autoFocus={autoFocus}
      type="button"
      aria-label="Unlock"
      className="absolute inset-0 size-full z-40 text-white text-left bg-black bg-center bg-cover touch-none flex flex-col justify-end px-[6%] pb-[16%] select-none"
      style={{
        backgroundImage:
          'linear-gradient(transparent 20%,#000a),url("' + background + '")',
      }}
      onPointerDown={(e) => {
        origin.current = e.clientY;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (
          e.currentTarget.hasPointerCapture(e.pointerId) &&
          !matchMedia("(prefers-reduced-motion: reduce)").matches
        )
          e.currentTarget.style.translate =
            "0 " + Math.min(0, e.clientY - origin.current) + "px";
      }}
      onPointerCancel={(e) => (e.currentTarget.style.translate = "")}
      onPointerUp={(e) => {
        const el = e.currentTarget,
          open = origin.current - e.clientY > el.clientHeight * 0.18;
        const from = el.style.translate || "0 0";
        el.style.translate = "";
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
          if (open) onUnlock();
          return;
        }
        el.animate(
          [{ translate: from }, { translate: open ? "0 -100%" : "0 0" }],
          { duration: 300, easing: "ease-out", fill: "forwards" },
        ).onfinish = () => {
          if (open) onUnlock();
        };
      }}
      onClick={(e) => {
        if (e.detail === 0) onUnlock();
      }}
    >
      <span className="text-[23cqw] font-extralight tracking-tighter leading-none">
        {now.toLocaleTimeString("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
        })}
      </span>
      <span className="text-[9cqw] font-light leading-tight">
        {now.toLocaleDateString("en-US", { weekday: "long" })}
        <br />
        {now.toLocaleDateString("en-US", { month: "long", day: "numeric" })}
      </span>
      {children}
    </button>
  );
}
