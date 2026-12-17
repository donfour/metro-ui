import type { ComponentProps, ReactNode } from "react";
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
  ...props
}: TileProps) {
  return (
    <button
      type="button"
      className={cn(
        "relative isolate flex w-full cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-none bg-[var(--metro-accent,#1ba1e2)] text-white hover:brightness-110 active:scale-[.96] motion-safe:transition-[filter,transform] focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-50",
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
