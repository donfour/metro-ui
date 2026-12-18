"use client";
import type { ComponentProps } from "react";
import * as UI from "@radix-ui/react-tabs";
import { cn } from "@/lib/utils";
import { useRef, useState } from "react";
export function Pivot({
  className,
  value,
  defaultValue,
  onValueChange,
  onTouchStart,
  onTouchEnd,
  ...props
}: ComponentProps<typeof UI.Root>) {
  const start = useRef<[number, number] | null>(null);
  const [current, setCurrent] = useState(defaultValue);
  const select = (next: string) => {
    if (value === undefined) setCurrent(next);
    onValueChange?.(next);
  };
  return (
    <UI.Root
      value={value ?? current}
      onValueChange={select}
      className={cn("min-w-0", className)}
      onTouchStart={(e) => {
        onTouchStart?.(e);
        const t = e.touches[0];
        start.current =
          e.touches.length === 1 &&
          !(e.target as HTMLElement).closest(
            "input,textarea,select,[role=slider],[role=tablist]",
          )
            ? [t.clientX, t.clientY]
            : null;
      }}
      onTouchEnd={(e) => {
        onTouchEnd?.(e);
        if (!start.current || e.defaultPrevented) return;
        const [x, y] = start.current;
        start.current = null;
        const t = e.changedTouches[0],
          delta = t.clientX - x;
        if (
          Math.abs(delta) < 55 ||
          Math.abs(delta) < Math.abs(t.clientY - y) * 1.5
        )
          return;
        const tabs = Array.from(
          e.currentTarget.querySelectorAll<HTMLButtonElement>(
            ":scope > [role=tablist] > [role=tab]:enabled",
          ),
        );
        const i = tabs.findIndex((tab) => tab.ariaSelected === "true");
        if (i >= 0 && tabs.length > 1) {
          const tab = tabs[(i - Math.sign(delta) + tabs.length) % tabs.length];
          const next = tab.dataset.pivotValue;
          if (next !== undefined) select(next);
          tab.scrollIntoView({ block: "nearest", inline: "nearest" });
        }
      }}
      {...props}
    />
  );
}
export function PivotList({
  className,
  ...props
}: ComponentProps<typeof UI.List>) {
  return (
    <UI.List
      className={cn(
        "flex gap-5 overflow-x-auto [scrollbar-width:none]",
        className,
      )}
      {...props}
    />
  );
}
export function PivotTrigger({
  className,
  ...props
}: ComponentProps<typeof UI.Trigger>) {
  return (
    <UI.Trigger
      data-pivot-value={props.value}
      onFocus={(e) =>
        e.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" })
      }
      className={cn(
        "cursor-pointer text-4xl font-light leading-tight text-nowrap opacity-55 data-[state=active]:opacity-100 hover:opacity-80 focus-visible:-outline-offset-2",
        className,
      )}
      {...props}
    />
  );
}
export function PivotContent({
  className,
  ...props
}: ComponentProps<typeof UI.Content>) {
  return (
    <UI.Content className={cn("mt-4 touch-pan-y", className)} {...props} />
  );
}
