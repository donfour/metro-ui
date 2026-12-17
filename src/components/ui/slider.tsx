"use client";
import type { ComponentProps } from "react";
import * as UI from "@radix-ui/react-slider";
import { cn } from "@/lib/utils";
export function Slider({
  className,
  "aria-label": label,
  "aria-labelledby": labelledBy,
  min = 0,
  max = 100,
  defaultValue,
  value,
  ...props
}: ComponentProps<typeof UI.Root>) {
  return (
    <UI.Root
      min={min}
      max={max}
      defaultValue={defaultValue}
      value={value}
      className={cn(
        "relative flex w-full touch-none select-none items-center h-10 cursor-pointer data-[disabled]:opacity-40 data-[orientation=vertical]:flex-col data-[orientation=vertical]:w-10 data-[orientation=vertical]:h-40",
        className,
      )}
      {...props}
    >
      <UI.Track className="relative h-2 flex-1 bg-current/25 data-[orientation=vertical]:w-2">
        <UI.Range className="absolute data-[orientation=horizontal]:h-full bg-[var(--metro-accent,#1ba1e2)] data-[orientation=vertical]:w-full" />
      </UI.Track>
      {(value ?? defaultValue ?? [min]).map((_, i) => (
        <UI.Thumb
          key={i}
          aria-label={label}
          aria-labelledby={labelledBy}
          className="block w-3 h-7 bg-current focus-visible:outline-offset-4 data-[orientation=vertical]:w-7 data-[orientation=vertical]:h-3"
        />
      ))}
    </UI.Root>
  );
}
