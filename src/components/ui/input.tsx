import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
export function Input({ className, ...props }: ComponentProps<"input">) {
  return (
    <input
      className={cn(
        "w-full min-w-0 rounded-none h-10 border-[3px] border-transparent bg-neutral-200 dark:bg-neutral-300 px-2 text-base text-black placeholder:text-neutral-600 focus:border-[var(--metro-accent,#1ba1e2)] focus:bg-white focus:outline-none disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}
