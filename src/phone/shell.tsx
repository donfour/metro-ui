import { useEffect, useRef, useState, type ReactNode, type Ref } from "react";
import { Camera, Sun, Volume2, Lock } from "lucide-react";
import { Button } from "../components/ui/button";
import { ContextMenu } from "../components/ui/context-menu";
import { ActionCenter, type Notice } from "../components/ui/action-center";
import { AppSwitcher } from "../components/ui/app-switcher";
import { JumpList } from "../components/ui/jump-list";
import { Slider } from "../components/ui/slider";
import { apps, colors, go, type AppName } from "./data";
import { appNames } from "./model";

export type Task = {
  name: string;
  path: string;
  prior: string[];
  preview?: HTMLElement;
  scroll: number;
  pivot?: string;
};
export type Layer =
  "center" | "tasks" | "volume" | "lock" | "letters" | "menu" | "reset" | "";
export function Snapshot({ task }: { task: Task }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!task.preview) return;
    const copy = task.preview.cloneNode(true) as HTMLElement;
    copy.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id"));
    root.current!.replaceChildren(copy);
    copy.scrollTop = task.scroll;
  }, [task]);
  return task.preview ? (
    <div className="size-full [container-type:inline-size]" ref={root} />
  ) : (
    <div className="grid grid-cols-2 gap-2 p-3">
      {appNames.slice(0, 8).map((n) => (
        <span
          key={n}
          className="bg-[var(--metro-accent)] text-white grid aspect-square place-items-center [&>svg]:w-1/2"
        >
          {apps[n]}
        </span>
      ))}
    </div>
  );
}
export function SystemPanel({
  layer,
  open,
  tasks,
  resume,
  quit,
  resetDemo,
  notices,
  dismiss,
  light,
  change,
  volume,
  adjust,
  menu,
  pin,
  pinned,
  pullRef,
}: {
  layer: Layer;
  open: (l: Layer) => void;
  tasks: Task[];
  resume: (name: string) => void;
  quit: (name: string) => void;
  resetDemo: () => void;
  notices: Notice[];
  dismiss: (id?: string) => void;
  light: boolean;
  change: (v: boolean) => void;
  volume: number;
  adjust: (v: number) => void;
  menu: AppName;
  pin: () => void;
  pinned: boolean;
  pullRef: Ref<(distance: number) => void>;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const close = () => open("");
  useEffect(() => {
    if (!layer || layer === "lock") return;
    const el = ref.current!;
    if (layer === "reset")
      el.querySelector<HTMLElement>("[data-cancel]")?.focus();
    else if (layer !== "menu") el.focus();
    if (
      layer !== "menu" &&
      layer !== "center" &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      el.firstElementChild?.animate(
        layer === "tasks"
          ? [{ scale: 1.3 }, { scale: 1 }]
          : layer === "reset"
            ? [
                { transform: "perspective(800px) rotateX(-90deg)" },
                { transform: "none" },
              ]
            : layer === "volume"
              ? [{ translate: "0 -100%" }, { translate: "0 0" }]
              : [{ opacity: 0 }, { opacity: 1 }],
        { duration: layer === "tasks" ? 250 : 300, easing: "ease-out" },
      );
  }, [layer]);
  useEffect(() => {
    if (layer === "volume") {
      const t = setTimeout(close, 3000);
      return () => clearTimeout(t);
    }
  }, [layer, volume]);
  if (layer === "lock") return null;
  const center = !layer || layer === "center";
  function start(name: AppName) {
    close();
    go(name);
  }
  const quick = (label: string, icon: ReactNode, action: () => void) => (
    <button className="truncate" onClick={action}>
      <span className="grid place-items-center h-[12cqw] mb-1 text-white bg-[var(--metro-accent)]">
        {icon}
      </span>
      {label}
    </button>
  );
  return (
    <div
      className={
        "absolute inset-x-0 top-0 bottom-[6%] z-30 outline-none" +
        (center ? " overflow-clip" : " overflow-auto") +
        (layer === "reset" ? " bg-black/60" : "")
      }
      ref={ref}
      inert={!layer}
      tabIndex={-1}
      onClick={(e) => {
        if (!center && e.target === e.currentTarget) close();
      }}
    >
      {center && (
        <ActionCenter
          open={layer === "center"}
          pullRef={pullRef}
          notices={notices}
          dismiss={dismiss}
          onSettings={() => start("Settings")}
          onClose={close}
        >
          {quick("camera", <Camera />, () => start("Camera"))}
          {quick("volume", <Volume2 />, () => open("volume"))}
          {quick(light ? "light" : "dark", <Sun />, () => change(!light))}
          {quick("lock", <Lock />, () => open("lock"))}
        </ActionCenter>
      )}
      {layer === "reset" && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="reset-title"
          aria-describedby="reset-message"
          onKeyDown={(e) => {
            if (e.key !== "Tab") return;
            e.preventDefault();
            const [reset, cancel] = e.currentTarget.querySelectorAll("button");
            (document.activeElement === cancel ? reset : cancel).focus();
          }}
          className="origin-top bg-neutral-200 px-[5%] py-[4%] text-black dark:bg-[#1f1f1f] dark:text-white"
        >
          <h2 id="reset-title" className="text-[6.67cqw] font-semibold">
            Reset demo?
          </h2>
          <p id="reset-message" className="my-[4%] text-[4.72cqw] leading-snug">
            Restore the original Start layout, theme and backgrounds? This
            removes custom folders and keeps your notes, appointments and
            photos.
          </p>
          <div className="grid grid-cols-2 gap-[2.5cqw]">
            <Button onClick={resetDemo}>reset</Button>
            <Button data-cancel onClick={close}>
              cancel
            </Button>
          </div>
        </div>
      )}
      {layer === "volume" && (
        <div className="p-[5%] bg-neutral-200 dark:bg-[#1f1f1f]">
          <div className="flex gap-3 text-xl">
            <Volume2 />
            media + apps<span className="ml-auto">{volume}</span>
          </div>
          <Slider
            value={volume}
            onValueChange={adjust}
            min={0}
            max={30}
            aria-label="Media volume"
          />
        </div>
      )}
      {layer === "tasks" && (
        <AppSwitcher
          apps={tasks.map((task) => ({
            name: task.name,
            preview: <Snapshot task={task} />,
          }))}
          close={quit}
          resume={resume}
        />
      )}
      {layer === "letters" && (
        <JumpList
          letters={appNames.map((s) => s[0].toLowerCase())}
          onJump={(c) => {
            close();
            requestAnimationFrame(() =>
              document
                .getElementById("jump-" + c)
                ?.scrollIntoView({ block: "start" }),
            );
          }}
        />
      )}
      {layer === "menu" && (
        <div className="mt-[40%]">
          <ContextMenu
            items={[
              {
                label: pinned ? "unpin from Start" : "pin to Start",
                choose: pin,
              },
            ]}
            onClose={close}
          />
        </div>
      )}
    </div>
  );
}
export function AppList({
  query,
  showLetters,
  menu,
}: {
  query: string;
  showLetters: () => void;
  menu: (name: AppName) => void;
}) {
  const long = useRef(0),
    suppress = useRef(false);
  useEffect(() => () => clearTimeout(long.current), []);
  const names = appNames
    .filter((n) => n.toLowerCase().includes(query.toLowerCase()))
    .sort();
  return (
    <>
      {names.map((n, i) => (
        <div key={n}>
          {!query && names[i - 1]?.[0] !== n[0] && (
            <button
              className="grid size-[14cqw] items-end text-left pl-1 border-[3px] text-[8cqw] mt-[4cqw]"
              aria-label={"Jump from " + n[0]}
              id={"jump-" + n[0].toLowerCase()}
              data-metro-item
              onClick={showLetters}
            >
              {n[0].toLowerCase()}
            </button>
          )}
          <button
            className="row select-none"
            data-metro-item
            onClick={() => {
              if (!suppress.current) go(n);
              suppress.current = false;
            }}
            onContextMenu={(e) => {
              e.preventDefault();
              clearTimeout(long.current);
              menu(n);
            }}
            onKeyDown={(e) => {
              if (e.key === "ContextMenu" || (e.shiftKey && e.key === "F10")) {
                e.preventDefault();
                menu(n);
              }
            }}
            onPointerDown={() => {
              suppress.current = false;
              long.current = window.setTimeout(() => {
                suppress.current = true;
                menu(n);
              }, 500);
            }}
            onPointerCancel={() => clearTimeout(long.current)}
            onPointerUp={() => clearTimeout(long.current)}
            onPointerLeave={() => clearTimeout(long.current)}
          >
            <i style={{ backgroundColor: colors[n] }}>{apps[n]}</i>
            {n}
          </button>
        </div>
      ))}
      {!names.length && <p data-metro-item>No matching apps</p>}
    </>
  );
}
export function BackKey({
  back,
  tasks,
  children,
}: {
  back: () => void;
  tasks: () => void;
  children: ReactNode;
}) {
  const timer = useRef(0),
    pressed = useRef(false);
  function cancel() {
    clearTimeout(timer.current);
  }
  return (
    <button
      aria-label="Back"
      onPointerDown={() => {
        pressed.current = false;
        timer.current = window.setTimeout(() => {
          pressed.current = true;
          tasks();
        }, 500);
      }}
      onContextMenu={(e) => {
        e.preventDefault();
        cancel();
        pressed.current = true;
        tasks();
      }}
      onPointerCancel={cancel}
      onPointerLeave={cancel}
      onPointerUp={(e) => {
        cancel();
        if (e.pointerType === "touch" && !pressed.current) {
          pressed.current = true;
          back();
        }
      }}
      onClick={(e) => {
        if (e.detail === 0 || !pressed.current) back();
        pressed.current = false;
      }}
    >
      {children}
    </button>
  );
}
