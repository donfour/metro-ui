"use client";
import {
  useState,
  useEffect,
  useRef,
  useLayoutEffect,
  type ReactNode,
} from "react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
export function AppBar({
  className,
  children,
  menu,
  ...props
}: ComponentProps<"nav"> & { menu?: ReactNode }) {
  const [expanded, show] = useState(false);
  const bar = useRef<HTMLElement>(null),
    height = useRef(0);
  useLayoutEffect(() => {
    const el = bar.current;
    if (!el || !menu) return;
    const diff = el.offsetHeight - height.current;
    if (
      height.current &&
      diff &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      el.animate([{ translate: "0 " + diff + "px" }, { translate: "0 0" }], {
        duration: expanded ? 250 : 200,
        easing: "ease-out",
      });
    height.current = el.offsetHeight;
  }, [expanded, menu]);
  useEffect(() => {
    if (!expanded) return;
    function back(e: Event) {
      e.preventDefault();
      show(false);
    }
    function outside(e: Event) {
      if (!bar.current?.contains(e.target as Node)) show(false);
    }
    document.addEventListener("pointerdown", outside);
    window.addEventListener("metro-back", back);
    return () => {
      window.removeEventListener("metro-back", back);
      document.removeEventListener("pointerdown", outside);
    };
  }, [expanded]);
  return (
    <nav
      ref={bar}
      className={cn("relative bg-neutral-200 dark:bg-[#1f1f1f] p-3", className)}
      {...props}
    >
      <div
        className="flex justify-center gap-6"
        data-collapsed={(!!menu && !expanded) || undefined}
      >
        {children}
      </div>
      {menu && (
        <>
          <button
            className="absolute top-0 right-0 h-9 w-12 tracking-widest"
            aria-label="More"
            aria-expanded={expanded}
            onClick={() => show(!expanded)}
          >
            •••
          </button>
          {expanded && <div className="mt-2 text-left text-xl">{menu}</div>}
        </>
      )}
    </nav>
  );
}
export function AppBarButton({
  label,
  children,
  className,
  ...props
}: ComponentProps<"button"> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      className={cn(
        "flex min-w-12 flex-col items-center gap-1 text-xs cursor-pointer disabled:opacity-50",
        className,
      )}
      {...props}
    >
      <span className="grid size-10 place-items-center rounded-full border-[3px] border-current hover:bg-current/10 active:bg-[var(--metro-accent,#1ba1e2)]">
        {children}
      </span>
      <span className="[[data-collapsed]_&]:hidden">{label}</span>
    </button>
  );
}
