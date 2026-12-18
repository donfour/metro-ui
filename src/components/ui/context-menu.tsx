"use client";
import { useLayoutEffect, useRef } from "react";

export function ContextMenu({
  items,
  onClose,
}: {
  items: { label: string; choose: () => void }[];
  onClose: () => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = root.current!;
    el.querySelector("button")?.focus();
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      el.animate(
        [
          { scale: "0 .05" },
          { scale: "1 .05", offset: 0.76 },
          { scale: "1 1" },
        ],
        { duration: 500, easing: "ease-out" },
      );
  }, []);
  return (
    <div
      ref={root}
      role="menu"
      className="origin-top-left w-full bg-black text-white dark:bg-white dark:text-black py-4 text-2xl"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          onClose();
        }
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          const buttons = Array.from(root.current!.querySelectorAll("button"));
          const i = buttons.indexOf(
            document.activeElement as HTMLButtonElement,
          );
          buttons[
            (i + (e.key === "ArrowDown" ? 1 : -1) + buttons.length) %
              buttons.length
          ].focus();
        }
      }}
    >
      {items.map(({ label, choose }) => (
        <button
          className="block w-full text-left px-[5%] py-2 focus-visible:-outline-offset-2 active:text-[var(--metro-accent)]"
          key={label}
          role="menuitem"
          onClick={() => {
            onClose();
            choose();
          }}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
