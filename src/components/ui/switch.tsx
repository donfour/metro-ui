"use client";
import type { ComponentProps } from "react";
import { Switch as SDKSwitch, SwitchThumb } from "@ui-sdk/react/switch";
import { cn } from "@/lib/utils";
export function Switch({
  className,
  ...props
}: ComponentProps<typeof SDKSwitch>) {
  return (
    <SDKSwitch
      className={(state) =>
        cn(
          "group flex h-6 w-14 shrink-0 cursor-pointer items-center border-2 border-current p-[3px] data-[disabled]:opacity-40 focus-visible:outline-offset-4",
          typeof className === "function" ? className(state) : className,
        )
      }
      {...props}
    >
      <span className="flex h-full w-full items-center bg-current/20 group-data-[checked]:bg-[var(--metro-accent,#1ba1e2)]">
        <SwitchThumb className="block h-7 w-3 bg-current ring-2 ring-white dark:ring-black motion-safe:transition-transform motion-safe:duration-500 -translate-x-1.5 data-[checked]:translate-x-10" />
      </span>
    </SDKSwitch>
  );
}
