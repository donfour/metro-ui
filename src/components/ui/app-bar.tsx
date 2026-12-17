import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
export function AppBar({ className, ...props }: ComponentProps<"nav">) {
  return (
    <nav
      className={cn(
        "flex justify-center gap-6 bg-neutral-200 dark:bg-[#1f1f1f] p-3",
        className,
      )}
      {...props}
    />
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
      className={cn(
        "flex min-w-12 flex-col items-center gap-1 text-xs cursor-pointer disabled:opacity-50",
        className,
      )}
      {...props}
    >
      <span className="grid size-10 place-items-center rounded-full border-2 border-current hover:bg-current/10 active:bg-[var(--metro-accent,#1ba1e2)]">
        {children}
      </span>
      {label}
    </button>
  );
}
