"use client";
import { useRef, useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Check, X } from "lucide-react";
const pad = (n: number) => String(n).padStart(2, "0");
function Wheel({
  label,
  value,
  choices,
  select,
  loop = false,
}: {
  label: string;
  value: number;
  choices: string[];
  select: (n: number) => void;
  loop?: boolean;
}) {
  const [active, set] = useState(false),
    origin = useRef(0),
    [distance, drag] = useState(0);
  function entry(i: number) {
    return loop ? (i + choices.length) % choices.length : i;
  }
  function step(n: number) {
    const j = entry(value + n);
    select(Math.min(choices.length - 1, Math.max(j, 0)));
  }
  return (
    <div
      tabIndex={0}
      role="spinbutton"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={choices.length - 1}
      aria-valuetext={choices[value]}
      className="relative flex w-1/3 items-center touch-none select-none cursor-pointer"
      onFocus={() => set(true)}
      onBlur={() => set(false)}
      onKeyDown={(e) => {
        if (["ArrowUp", "ArrowDown"].includes(e.key)) {
          e.preventDefault();
          step(e.key === "ArrowUp" ? -1 : 1);
        }
      }}
      onWheel={(e) => {
        set(true);
        step(Math.sign(e.deltaY));
      }}
      onPointerDown={(e) => {
        e.currentTarget.focus();
        origin.current = e.clientY;
        e.currentTarget.setPointerCapture(e.pointerId);
        set(true);
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId))
          drag(e.clientY - origin.current);
      }}
      onPointerCancel={() => drag(0)}
      onPointerUp={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const delta = (e.clientY - origin.current) / r.width;
        const n =
          Math.abs(delta) > 0.18
            ? -Math.round(delta)
            : Math.round((e.clientY - r.top - r.height / 2) / r.width);
        step(n);
        drag(0);
        if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
          e.currentTarget.animate(
            [
              { translate: "0 " + (n + delta) * r.width + "px" },
              { translate: "0 0" },
            ],
            { duration: 320, easing: "ease-out" },
          );
      }}
    >
      {[-2, -1, 0, 1, 2].map(
        (i) =>
          choices[entry(value + i)] !== undefined && (
            <span
              key={i}
              className="absolute w-[92.5%] aspect-square left-[3.75%] grid place-items-center border-[3px] text-[10cqw] font-light motion-safe:transition-opacity motion-safe:duration-[330ms]"
              style={{
                transform:
                  "translateY(calc(" + i * 108.1 + "% + " + distance + "px))",
                opacity: i && !active ? 0 : 1,
                background: i ? "transparent" : "var(--metro-accent,#1ba1e2)",
                color: i ? "inherit" : "white",
                borderColor: i ? "#777" : "transparent",
              }}
            >
              {choices[entry(value + i)]}
            </span>
          ),
      )}
    </div>
  );
}
export function DateTimePicker({
  kind,
  value,
  onChange,
}: {
  kind: "date" | "time";
  value: string;
  onChange: (value: string) => void;
}) {
  const [open, show] = useState(false),
    [draft, set] = useState(new Date());
  const trigger = useRef<HTMLButtonElement>(null),
    popup = useRef<HTMLDivElement>(null);
  const date = kind === "date";
  function close() {
    show(false);
    trigger.current?.focus();
  }
  useEffect(() => {
    if (!open) return;
    function back(e: Event) {
      e.preventDefault();
      close();
    }
    window.addEventListener("metro-back", back);
    popup.current?.focus();
    return () => window.removeEventListener("metro-back", back);
  }, [open]);
  const d = draft.getDate(),
    m = draft.getMonth(),
    y = draft.getFullYear(),
    h = draft.getHours(),
    minute = draft.getMinutes();
  const digits = (n: number, first = 0) =>
    Array.from({ length: n }, (_, i) => pad(i + first));
  const month = (year: number, num: number) =>
    set(new Date(year, num, Math.min(d, new Date(year, num + 1, 0).getDate())));
  const time = (hour: number, min: number) =>
    set(new Date(2000, 0, 1, hour, min));
  const host = trigger.current?.closest(".device");
  return (
    <>
      <button
        className="bg-neutral-300 text-black h-10 px-2 text-left"
        ref={trigger}
        type="button"
        aria-label={"Choose " + kind}
        onClick={() => {
          set(new Date(date ? value + "T12:00" : "2000-01-01T" + value));
          show(true);
        }}
      >
        {date
          ? new Date(value + "T12:00").toLocaleDateString("en-US")
          : new Date("2000-01-01T" + value).toLocaleTimeString("en-US", {
              timeStyle: "short",
            })}
      </button>
      {open &&
        createPortal(
          <div
            ref={popup}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label={"Choose " + kind}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.preventDefault();
                close();
              }
              if (e.key === "Tab") {
                const targets = popup.current!.querySelectorAll<HTMLElement>(
                  "button,[role=spinbutton]",
                );
                const i = Array.from(targets).indexOf(
                  document.activeElement as HTMLElement,
                );
                e.preventDefault();
                targets[
                  (i + (e.shiftKey ? -1 : 1) + targets.length) % targets.length
                ].focus();
              }
            }}
            className={
              (host
                ? "absolute bottom-[6%]"
                : "fixed bottom-0 max-w-[480px] mx-auto") +
              " inset-x-0 top-0 z-50 flex flex-col bg-white dark:bg-black text-black dark:text-white overflow-hidden outline-none [container-type:inline-size]"
            }
          >
            <strong className="uppercase px-[5%] pt-[5%]">choose {kind}</strong>
            <div className="flex flex-1 overflow-hidden">
              {date ? (
                <>
                  <Wheel
                    label="Month"
                    choices={digits(12, 1)}
                    value={m}
                    select={(n) => month(y, n)}
                    loop
                  />
                  <Wheel
                    label="Day"
                    choices={digits(new Date(y, m + 1, 0).getDate(), 1)}
                    value={d - 1}
                    select={(n) => set(new Date(y, m, n + 1))}
                    loop
                  />
                  <Wheel
                    label="Year"
                    choices={digits(201, 1900)}
                    value={y - 1900}
                    select={(n) => month(n + 1900, m)}
                  />
                </>
              ) : (
                <>
                  <Wheel
                    label="Hour"
                    choices={digits(12, 1)}
                    value={(h + 11) % 12}
                    select={(n) =>
                      time(((n + 1) % 12) + (h >= 12 ? 12 : 0), minute)
                    }
                    loop
                  />
                  <Wheel
                    label="Minute"
                    choices={digits(60)}
                    value={minute}
                    select={(n) => time(h, n)}
                    loop
                  />
                  <Wheel
                    label="AM or PM"
                    choices={["AM", "PM"]}
                    value={Number(h >= 12)}
                    select={(n) => time((h % 12) + 12 * n, minute)}
                  />
                </>
              )}
            </div>
            <div className="relative flex justify-center gap-8 p-3 bg-neutral-200 dark:bg-neutral-900">
              <button
                className="rounded-full border-[3px] p-2"
                aria-label="done"
                onClick={() => {
                  onChange(
                    date
                      ? [y, pad(m + 1), pad(d)].join("-")
                      : pad(h) + ":" + pad(minute),
                  );
                  close();
                }}
              >
                <Check />
              </button>
              <button
                className="rounded-full border-[3px] p-2"
                aria-label="cancel"
                onClick={close}
              >
                <X />
              </button>
            </div>
          </div>,
          host ?? document.body,
        )}
    </>
  );
}
