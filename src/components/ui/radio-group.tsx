"use client";
import type { ComponentProps } from "react";
import * as UI from "@radix-ui/react-radio-group";
import { cn } from "@/lib/utils";
export function RadioGroup({
  className,
  ...props
}: ComponentProps<typeof UI.Root>) {
  return <UI.Root className={cn("grid gap-3", className)} {...props} />;
}
export function RadioGroupItem({
  className,
  ...props
}: ComponentProps<typeof UI.Item>) {
  return (
    <UI.Item
      className={cn(
        "grid size-6 cursor-pointer place-items-center rounded-full border-[2.5px] border-current disabled:opacity-50 focus-visible:outline-offset-4",
        className,
      )}
      {...props}
    >
      <UI.Indicator className="size-3 rounded-full bg-current" />
    </UI.Item>
  );
}
