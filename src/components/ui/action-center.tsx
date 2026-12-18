"use client";
import { useRef, type ReactNode } from "react";
export type Notice = {
  id: string;
  title: string;
  detail: string;
  open: () => void;
};
export function ActionCenter({
  notices,
  dismiss,
  children,
  onSettings,
  onClose,
}: {
  notices: Notice[];
  dismiss: (id?: string) => void;
  children?: ReactNode;
  onSettings: () => void;
  onClose: () => void;
}) {
  const start = useRef(0);
  return (
    <div
      role="dialog"
      aria-label="Action center"
      className="flex flex-col h-full px-[5%] pt-[6%] bg-neutral-200 dark:bg-[#1f1f1f]"
    >
      <div className="grid grid-cols-4 gap-[2.5cqw] text-[3.3cqw]">
        {children}
      </div>
      <div className="flex justify-between text-[4cqw] uppercase font-semibold my-5">
        <button onClick={() => dismiss()}>CLEAR ALL</button>
        <button onClick={onSettings}>ALL SETTINGS</button>
      </div>
      <div className="flex-1 overflow-auto">
        {notices.map((n) => (
          <button
            key={n.id}
            className="block text-left w-full py-4 touch-pan-y border-t border-neutral-500"
            onClick={n.open}
            onPointerDown={(e) => {
              start.current = e.clientX;
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (e.currentTarget.hasPointerCapture(e.pointerId))
                e.currentTarget.style.translate =
                  Math.max(0, e.clientX - start.current) + "px";
            }}
            onPointerCancel={(e) => (e.currentTarget.style.translate = "")}
            onPointerUp={(e) => {
              e.currentTarget.style.translate = "";
              if (e.clientX - start.current > 80) dismiss(n.id);
            }}
            onKeyDown={(e) => {
              if (e.key === "Delete") dismiss(n.id);
            }}
          >
            <strong className="block uppercase text-[4cqw]">{n.title}</strong>
            <span className="text-[5cqw]">{n.detail}</span>
          </button>
        ))}
        {!notices.length && <p>No new notifications</p>}
      </div>
      <button
        className="h-12 grid place-items-center touch-none"
        aria-label="Close notifications"
        onClick={onClose}
        onPointerDown={(e) => {
          start.current = e.clientY;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerUp={(e) => {
          if (start.current - e.clientY > 48) onClose();
        }}
      >
        <span className="w-12 border-b-4" />
      </button>
    </div>
  );
}
