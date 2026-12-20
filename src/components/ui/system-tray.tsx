"use client";
import { useRef, type ReactNode } from "react";
import { BatteryFull, Signal, Wifi } from "lucide-react";
export function SystemTray({
  inert,
  now,
  onOpen,
  onPull,
  children,
}: {
  inert?: boolean;
  now: Date;
  onOpen: () => void;
  onPull?: (distance: number) => void;
  children?: ReactNode;
}) {
  const gesture = useRef({ y: 0, moved: false });
  return (
    <button
      inert={inert}
      className="tray flex items-center px-[5%] h-[6.667cqw] shrink-0 gap-[2cqw] text-[4.16cqw] touch-none [&>svg]:w-[4.16cqw]"
      aria-label="Notifications"
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0) return;
        gesture.current = { y: e.clientY, moved: false };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
        const dy = e.clientY - gesture.current.y;
        if (Math.abs(dy) > 4) gesture.current.moved = true;
        if (gesture.current.moved) onPull?.(Math.max(dy, 0));
      }}
      onPointerCancel={() => onPull?.(0)}
      onPointerUp={(e) => {
        if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
        onPull?.(0);
        const dy = e.clientY - gesture.current.y;
        if (dy > 48 || (!gesture.current.moved && Math.abs(dy) <= 4)) onOpen();
      }}
      onClick={(e) => {
        if (e.detail === 0) onOpen();
      }}
    >
      <Signal />
      <Wifi />
      {children}
      <BatteryFull className="ml-auto !w-[5.83cqw]" />
      <time>
        {now.toLocaleTimeString("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
        })}
      </time>
    </button>
  );
}
