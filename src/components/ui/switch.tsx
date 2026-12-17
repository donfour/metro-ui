"use client";
import type { ComponentProps } from "react";
import * as UI from "@radix-ui/react-switch";
import { cn } from "@/lib/utils";
export function Switch({
  className,
  ...props
}: ComponentProps<typeof UI.Root>) {
  return (
    <UI.Root
      className={cn(
        "group flex h-6 w-14 shrink-0 cursor-pointer items-center border-2 border-current p-[3px] disabled:opacity-40 focus-visible:outline-offset-4",
        className,
      )}
      {...props}
    >
      <span className="flex h-full w-full items-center bg-current/20 group-data-[state=checked]:bg-[var(--metro-accent,#1ba1e2)]">
        <UI.Thumb className="block h-7 w-3 bg-current ring-2 ring-white dark:ring-black motion-safe:transition-transform -translate-x-1.5 data-[state=checked]:translate-x-10" />
      </span>
    </UI.Root>
  );
}
