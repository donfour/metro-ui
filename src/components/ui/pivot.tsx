"use client";
import type { ComponentProps } from "react";
import {
  Tabs as SDKTabs,
  TabsList,
  TabsTab,
  TabsPanel,
} from "@ui-sdk/react/tabs";
import { cn } from "@/lib/utils";
import { useRef, useState, useLayoutEffect, useImperativeHandle } from "react";
export function Pivot({
  ref,
  className,
  value,
  defaultValue,
  onValueChange,
  onTouchStart,
  onTouchEnd,
  onTouchMove,
  onTouchCancel,
  ...props
}: Omit<
  ComponentProps<typeof SDKTabs>,
  "value" | "defaultValue" | "onValueChange"
> & {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}) {
  const start = useRef<{
    x: number;
    y: number;
    time: number;
    dx: number;
  } | null>(null);
  const host = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => host.current!, []);
  const last = useRef<string | undefined>(undefined);
  const swipe = useRef(0);
  const tabs = () =>
    Array.from(
      host.current!.querySelectorAll<HTMLButtonElement>(
        ":scope > [role=tablist] > [role=tab]",
      ),
    );
  const panel = () =>
    host.current!.querySelector<HTMLElement>(
      ":scope > [role=tabpanel][data-selected]",
    );
  const canMove = () => !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const slide = (el: HTMLElement, offset: number) => {
    if (!canMove() || !el.animate) return;
    el.animate(
      Array.from({ length: 31 }, (_, i) => ({
        translate: (offset * Math.expm1(6 - i / 5)) / Math.expm1(6) + "px",
      })),
      { duration: 300 },
    );
  };
  const [current, setCurrent] = useState(defaultValue);
  const select = (next: string) => {
    if (value === undefined) setCurrent(next);
    onValueChange?.(next);
  };
  const active = value ?? current;
  useLayoutEffect(() => {
    const headers = tabs();
    if (active === undefined) {
      const first = headers.find((t) => !t.hasAttribute("data-disabled"));
      if (first) setCurrent(first.dataset.pivotValue);
      return;
    }
    const index = headers.findIndex((t) => t.dataset.pivotValue === active);
    const previous = headers.findIndex(
      (t) => t.dataset.pivotValue === last.current,
    );
    last.current = active;
    if (index < 0) return;
    const direction = swipe.current
      ? -Math.sign(swipe.current)
      : Math.sign(index - previous);
    const before = headers.map((t) => t.offsetLeft);
    headers.forEach((tab, i) => {
      // Keep the public Metro styling hook alongside UI SDK's data-selected.
      tab.toggleAttribute("data-active", i === index);
      tab.style.order = String((i - index + headers.length) % headers.length);
    });
    if (previous >= 0 && previous !== index) {
      const list = headers[index].parentElement!;
      list.scrollLeft = 0;
      const after = headers.map((t) => t.offsetLeft);
      const total = list.scrollWidth;
      headers.forEach((tab, i) => {
        const delta = before[i] - after[i];
        slide(tab, delta * direction < 0 ? delta + direction * total : delta);
      });
      const content = panel();
      if (content) {
        const distance = direction * host.current!.clientWidth + swipe.current;
        slide(content, distance);
        const rows = Array.from(
          content.querySelectorAll<HTMLElement>("[data-metro-item]"),
        );
        const step = (direction * host.current!.clientWidth) / 15;
        rows.slice(1, 15).forEach((row, i) => slide(row, (i + 1) * step));
      }
    }
    swipe.current = 0;
  }, [active]);
  function finish(commit: boolean) {
    const gesture = start.current;
    start.current = null;
    if (!gesture) return;
    const content = panel();
    if (content) content.style.removeProperty("translate");
    const enabled = tabs().filter((t) => !t.hasAttribute("data-disabled"));
    const index = enabled.findIndex((t) => t.dataset.pivotValue === active);
    const dx = gesture.dx;
    if (
      commit &&
      dx &&
      index >= 0 &&
      enabled.length > 1 &&
      (Math.abs(dx) > host.current!.clientWidth * 0.25 ||
        Math.abs(dx) / (performance.now() - gesture.time) > 0.45)
    ) {
      swipe.current = dx;
      select(
        enabled[(index - Math.sign(dx) + enabled.length) % enabled.length]
          .dataset.pivotValue!,
      );
    } else if (content && dx) slide(content, dx);
  }
  return (
    <SDKTabs
      ref={host}
      value={active ?? null}
      onValueChange={(next) => {
        if (next !== null) select(next);
      }}
      className={(state) =>
        cn(
          "min-w-0 overflow-x-clip",
          typeof className === "function" ? className(state) : className,
        )
      }
      onTouchStart={(e) => {
        onTouchStart?.(e);
        const t = e.touches[0];
        start.current =
          e.touches.length === 1 &&
          !(e.target as HTMLElement).closest(
            "input,textarea,select,[role=slider],[role=tablist]",
          )
            ? { x: t.clientX, y: t.clientY, time: performance.now(), dx: 0 }
            : null;
      }}
      onTouchMove={(e) => {
        onTouchMove?.(e);
        const gesture = start.current;
        if (!gesture) return;
        if (e.touches.length !== 1 || e.defaultPrevented) return finish(false);
        const dx = e.touches[0].clientX - gesture.x,
          dy = e.touches[0].clientY - gesture.y;
        if (!gesture.dx) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) < 14) return;
          if (Math.abs(dy) >= Math.abs(dx)) return finish(false);
        }
        gesture.dx = dx;
        const content = panel();
        if (content && canMove()) content.style.translate = dx + "px";
      }}
      onTouchEnd={(e) => {
        onTouchEnd?.(e);
        const gesture = start.current;
        if (gesture) {
          const dx = e.changedTouches[0].clientX - gesture.x;
          if (
            Math.abs(dx) >= 14 &&
            Math.abs(dx) > Math.abs(e.changedTouches[0].clientY - gesture.y)
          )
            gesture.dx = dx;
        }
        finish(!e.defaultPrevented);
      }}
      onTouchCancel={(e) => {
        onTouchCancel?.(e);
        finish(false);
      }}
      {...props}
    />
  );
}
export function PivotList({
  className,
  ...props
}: ComponentProps<typeof TabsList>) {
  return (
    <TabsList
      className={(state) =>
        cn(
          "flex gap-5 overflow-x-auto [scrollbar-width:none]",
          typeof className === "function" ? className(state) : className,
        )
      }
      {...props}
    />
  );
}
export function PivotTrigger({
  className,
  ...props
}: ComponentProps<typeof TabsTab> & { value: string }) {
  return (
    <TabsTab
      data-pivot-value={props.value}
      onFocus={(e) =>
        e.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" })
      }
      className={(state) =>
        cn(
          "cursor-pointer motion-safe:transition-opacity motion-safe:duration-200 text-4xl font-light leading-tight text-nowrap opacity-55 data-[selected]:opacity-100 hover:opacity-80 focus-visible:-outline-offset-2",
          typeof className === "function" ? className(state) : className,
        )
      }
      {...props}
    />
  );
}
export function PivotContent({
  className,
  ...props
}: ComponentProps<typeof TabsPanel> & { value: string }) {
  return (
    <TabsPanel
      className={(state) =>
        cn(
          "mt-4 touch-pan-y",
          typeof className === "function" ? className(state) : className,
        )
      }
      {...props}
    />
  );
}
