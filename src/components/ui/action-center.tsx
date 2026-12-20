"use client";
import { useImperativeHandle, useRef, type ReactNode, type Ref } from "react";
export type Notice = {
  id: string;
  title: string;
  detail: string;
  open: () => void;
};
export function ActionCenter({
  open = true,
  pullRef,
  notices,
  dismiss,
  children,
  onSettings,
  onClose,
}: {
  open?: boolean;
  /** Connect to SystemTray.onPull while keeping the panel mounted. */
  pullRef?: Ref<(distance: number) => void>;
  notices: Notice[];
  dismiss: (id?: string) => void;
  children?: ReactNode;
  onSettings: () => void;
  onClose: () => void;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const drag = useRef<{ height: number; origin: number } | null>(null);
  const start = useRef(0);
  const handle = useRef({ y: 0, moved: false });

  // Only the transform changes during a drag. On release the CSS transition
  // continues from that position to the controlled open or closed endpoint.
  function move(distance: number) {
    const el = panel.current!;
    if (!distance) {
      if (!drag.current) return;
      drag.current = null;
      el.style.removeProperty("transition-property");
      el.style.removeProperty("--action-y");
      return;
    }
    if (!drag.current) {
      const { height } = el.getBoundingClientRect();
      const origin = new DOMMatrixReadOnly(getComputedStyle(el).transform).m42;
      drag.current = { height, origin };
      el.style.transitionProperty = "none";
    }
    const { height, origin } = drag.current;
    const y = Math.max(-height, Math.min(0, origin + distance));
    el.style.setProperty("--action-y", y + "px");
  }
  useImperativeHandle(pullRef, () => move, []);

  return (
    <div
      ref={panel}
      inert={!open}
      aria-hidden={!open}
      role="dialog"
      aria-label="Action center"
      className="flex flex-col h-full px-[5%] pt-[6%] bg-neutral-200 dark:bg-[#1f1f1f] transition-transform duration-300 ease-out motion-reduce:transition-none"
      style={{
        transform: open
          ? "translateY(var(--action-y, 0px))"
          : "translateY(var(--action-y, -100%))",
      }}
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
        onClick={(e) => {
          if (e.detail === 0 || !handle.current.moved) onClose();
        }}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          handle.current = { y: e.clientY, moved: false };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
          const dy = e.clientY - handle.current.y;
          if (Math.abs(dy) > 4) handle.current.moved = true;
          if (handle.current.moved) move(Math.min(0, dy));
        }}
        onPointerCancel={() => move(0)}
        onPointerUp={(e) => {
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
          move(0);
          const dy = handle.current.y - e.clientY;
          if (Math.abs(dy) > 4) handle.current.moved = true;
          if (dy > 48) onClose();
        }}
      >
        <span className="w-12 border-b-4" />
      </button>
    </div>
  );
}
