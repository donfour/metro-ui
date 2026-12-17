"use client";
import type { ComponentProps } from "react";
import * as UI from "@radix-ui/react-checkbox";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";
export function Checkbox({
  className,
  ...props
}: ComponentProps<typeof UI.Root>) {
  return (
    <UI.Root
      className={cn(
        "grid size-6 shrink-0 place-content-center border-[2.5px] border-current cursor-pointer disabled:opacity-40 focus-visible:outline-offset-4 active:bg-[var(--metro-accent,#1ba1e2)]",
        className,
      )}
      {...props}
    >
      <UI.Indicator className="data-[state=indeterminate]:h-1 data-[state=indeterminate]:w-3 data-[state=indeterminate]:bg-current data-[state=indeterminate]:[&>svg]:hidden">
        <Check
          strokeWidth={3.7}
          size={23}
          className="-translate-y-0.5 translate-x-0.5"
        />
      </UI.Indicator>
    </UI.Root>
  );
}
