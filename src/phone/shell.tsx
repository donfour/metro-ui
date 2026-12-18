import { useEffect, useRef, useState, type ReactNode } from "react";
import { Camera, Sun, Volume2, Lock } from "lucide-react";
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
  "center" | "tasks" | "volume" | "lock" | "letters" | "menu" | "";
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
  notices,
  dismiss,
  light,
  change,
  volume,
  adjust,
  menu,
  pin,
  pinned,
  pull,
}: {
  layer: Layer;
  open: (l: Layer) => void;
  tasks: Task[];
  resume: (name: string) => void;
  quit: (name: string) => void;
  notices: Notice[];
  dismiss: (id?: string) => void;
  light: boolean;
  change: (v: boolean) => void;
  volume: number;
  adjust: (v: number) => void;
  menu: AppName;
  pin: () => void;
  pinned: boolean;
  pull: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const close = () => open("");
  useEffect(() => {
    if (!layer || layer === "lock") return;
    const el = ref.current!;
    if (layer !== "menu") el.focus();
    if (
      layer !== "menu" &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      el.firstElementChild?.animate(
        layer === "tasks"
          ? [{ scale: 1.3 }, { scale: 1 }]
          : layer === "center" || layer === "volume"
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
  if ((!layer && !pull) || layer === "lock") return null;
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
      className="absolute inset-x-0 top-0 bottom-[6%] z-30 overflow-auto outline-none"
      ref={ref}
      tabIndex={-1}
      style={
        pull
          ? {
              translate: "0 calc(-100% + " + pull + "px)",
              pointerEvents: "none",
            }
          : undefined
      }
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      {(layer === "center" || !!pull) && (
        <ActionCenter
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
