"use client";
import { useRef, type ReactNode } from "react";
import { X } from "lucide-react";
export function AppSwitcher({
  apps,
  resume,
  close,
}: {
  apps: { name: string; preview: ReactNode }[];
  resume: (id: string) => void;
  close: (id: string) => void;
}) {
  const y = useRef(0);
  return (
    <div
      role="dialog"
      aria-label="Open apps"
      className="bg-[var(--metro-accent,#1ba1e2)] text-white flex h-full items-center gap-[5%] px-[13%] overflow-x-auto snap-x snap-mandatory [scrollbar-width:none]"
    >
      {apps.map((app) => (
        <div
          key={app.name}
          className="snap-center relative shrink-0 w-full h-[74%]"
        >
          <div
            role="button"
            aria-label={"Resume " + app.name}
            tabIndex={0}
            className="relative overflow-hidden size-full bg-black touch-pan-x cursor-pointer"
            onPointerDown={(e) => {
              y.current = e.clientY;
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (
                e.currentTarget.hasPointerCapture(e.pointerId) &&
                app.name !== "Start"
              )
                e.currentTarget.style.translate =
                  "0 " + Math.max(0, e.clientY - y.current) + "px";
            }}
            onPointerCancel={(e) => (e.currentTarget.style.translate = "")}
            onPointerUp={(e) => {
              e.currentTarget.style.translate = "";
              if (e.clientY - y.current > 80 && app.name !== "Start")
                close(app.name);
            }}
            onClick={() => resume(app.name)}
            onKeyDown={(e) => {
              if (e.key === "Enter") resume(app.name);
            }}
          >
            <div inert className="absolute inset-0 pointer-events-none">
              {app.preview}
            </div>
          </div>
          {app.name !== "Start" && (
            <button
              aria-label={"Close " + app.name}
              className="absolute top-3 right-3 border-2 rounded-full p-1 bg-black/70"
              onClick={() => close(app.name)}
            >
              <X />
            </button>
          )}
          <span className="text-[5cqw]">{app.name}</span>
        </div>
      ))}
    </div>
  );
}
