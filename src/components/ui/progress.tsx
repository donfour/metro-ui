import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
export function Progress({
  value = 0,
  className,
  ...props
}: Omit<ComponentProps<"div">, "role"> & { value?: number }) {
  const percent = Math.min(100, Math.max(0, value));
  return (
    <div
      role="progressbar"
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn("h-1.5 w-full bg-current/25", className)}
      {...props}
    >
      <div
        className="h-full bg-[var(--metro-accent,#1ba1e2)] motion-safe:transition-[width]"
        style={{ width: percent + "%" }}
      />
    </div>
  );
}
