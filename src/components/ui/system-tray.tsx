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
  const y = useRef(0);
  return (
    <button
      inert={inert}
      className="tray flex items-center px-[5%] h-[6.667cqw] shrink-0 gap-[2cqw] text-[4.16cqw] touch-none [&>svg]:w-[4.16cqw]"
      aria-label="Notifications"
      onPointerDown={(e) => {
        y.current = e.clientY;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId))
          onPull?.(Math.max(e.clientY - y.current, 0));
      }}
      onPointerCancel={() => onPull?.(0)}
      onPointerUp={(e) => {
        onPull?.(0);
        if (e.clientY - y.current > 48) onOpen();
      }}
      onClick={onOpen}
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
