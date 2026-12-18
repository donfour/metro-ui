"use client";

import { Component, createRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type View = {
  viewKey: string;
  kind?: "page" | "start" | "apps" | "thread";
  children: ReactNode;
};
type Props = View & {
  direction?: "forward" | "back";
  className?: string;
  /** Playback rate. Set to 0 to disable motion. */
  speed?: number;
};
type State = { current: View; previous: View | null };

// Geometry and timings follow the WP8.1 tables at wp8.vercel.app/design/motion.md.
// Logical distances are measured at 480px. All elements share the camera.
function exponential(t: number, power: number) {
  return Math.expm1(t * power) / Math.expm1(power);
}
function sampled(frame: (t: number) => Keyframe) {
  return Array.from({ length: 41 }, (_, i) => frame(i / 40));
}

function transition(
  oldPane: HTMLElement,
  newPane: HTMLElement,
  from: View,
  to: View,
  back: boolean,
  selected: Element | null,
  speed: number,
) {
  const animations: Animation[] = [];
  const frame = newPane.getBoundingClientRect();
  const unit = frame.width / 480;
  const play = (
    el: HTMLElement,
    frames: Keyframe[],
    duration: number,
    delay = 0,
  ) => {
    animations.push(
      el.animate(frames, {
        duration: duration / speed,
        delay: delay / speed,
        fill: "both",
      }),
    );
  };
  const exit = (t: number) => exponential(t, 5);
  const startPair =
    (from.kind === "start" && to.kind === "apps") ||
    (from.kind === "apps" && to.kind === "start");
  if (startPair) {
    const sign = to.kind === "start" ? -1 : 1;
    for (const [el, offset] of [
      [oldPane, 0],
      [newPane, 1],
    ] as const) {
      play(
        el,
        sampled((t) => ({
          transform:
            "translateX(" +
            sign * 100 * (offset - 1 + exponential(1 - t, 6)) +
            "%)",
        })),
        350,
      );
    }
    return animations;
  }
  const tapped = selected?.closest<HTMLElement>("[data-metro-item]");
  const incomingTitle =
    newPane.querySelector<HTMLElement>("[data-metro-title]");
  const oldTitle = oldPane.querySelector<HTMLElement>("[data-metro-title]");
  const carry =
    !back &&
    incomingTitle &&
    oldPane.contains(tapped ?? null) &&
    tapped?.querySelector<HTMLElement>("[data-metro-label]")?.dataset
      .metroLabel === incomingTitle.dataset.metroTitle
      ? tapped?.querySelector<HTMLElement>("[data-metro-label]")
      : null;
  const restore =
    back && oldTitle
      ? Array.from(
          newPane.querySelectorAll<HTMLElement>("[data-metro-label]"),
        ).find(
          (node) => node.dataset.metroLabel === oldTitle.dataset.metroTitle,
        )
      : null;
  function turn(
    pane: HTMLElement,
    view: View,
    arriving: boolean,
    base: number,
  ) {
    const shell = view.kind === "start" || view.kind === "apps";
    const returning = shell ? arriving : back;
    const forwardSide = arriving !== returning;
    const surface = pane.firstElementChild as HTMLElement;
    if (!arriving && back && view.kind === "thread" && restore) {
      for (const el of surface.querySelectorAll<HTMLElement>(
        "[data-metro-item]",
      )) {
        if (el === oldTitle) continue;
        play(
          el,
          sampled((t) => ({
            transform: "translateY(" + 185 * unit * exponential(t, 2) + "px)",
            opacity: Math.min(1, (1 - t) * 3.75),
          })),
          150,
        );
      }
      return 300;
    }
    // The hub entrance uses a different camera and slides three independent layers.
    const hub = surface.querySelector<HTMLElement>("[data-panorama]");
    if (hub && arriving && !back) {
      play(
        hub,
        sampled((t) => ({
          transformOrigin: "-48% 50%",
          transform:
            "perspective(" +
            1670 * unit +
            "px) rotateY(" +
            90 * exponential(1 - t, 2) +
            "deg)",
          opacity: t === 0 ? 0 : 1,
        })),
        460,
        base + 35,
      );
      for (const layer of hub.querySelectorAll<HTMLElement>("[data-intro]")) {
        play(
          layer,
          sampled((t) => ({
            translate:
              Number(layer.dataset.intro) * unit * exit(1 - t) + "px 0",
          })),
          950,
          base + 35,
        );
      }
      return base + 985;
    }
    // Each top-level item rotates once. A plain view turns as one sheet.
    const items = Array.from(
      surface.querySelectorAll<HTMLElement>("[data-metro-item]"),
    ).filter((el) => {
      const parent = el.parentElement?.closest("[data-metro-item]");
      return !parent || !surface.contains(parent);
    });
    const feathered = items.length > 0;
    const targets = (feathered ? items : [surface])
      .map((el) => {
        const rect = el.getBoundingClientRect();
        const x = rect.left - frame.left,
          y = rect.top - frame.top;
        const delay = shell
          ? Math.max(0, 1 - y / frame.height) * 145 +
            (view.kind === "start" ? Math.max(0, 1 - x / frame.width) * 120 : 0)
          : feathered
            ? (Math.max(y, 0) * 0.375) / unit
            : 0;
        return { el, x, y, rect, delay };
      })
      .filter(
        ({ rect }) =>
          rect.height &&
          rect.width &&
          rect.bottom > frame.top &&
          rect.top < frame.bottom,
      );
    const duration =
      shell || !feathered
        ? arriving
          ? 300
          : 128
        : arriving
          ? back
            ? 144
            : 180
          : 102;
    const last = Math.max(
      0,
      ...targets.filter(({ el }) => el !== tapped).map((item) => item.delay),
    );
    let end = base;
    for (const item of targets) {
      const { el, x, y } = item;
      const held = !arriving && !back && el === tapped;
      const delay = base + (held ? last + (shell ? 150 : 140) : item.delay);
      if (held && carry) {
        play(
          carry,
          sampled((t) => ({
            transformOrigin: "bottom left",
            transform:
              "translateY(" +
              200 * unit * exit(t) +
              "px) rotateX(" +
              -80 * exponential(t, 4) +
              "deg) scale(" +
              (1 + 0.5 * exit(t)) +
              ")",
            opacity: Math.min(1, (1 - t) * 6),
          })),
          120,
          delay,
        );
        for (const sibling of el.querySelectorAll<HTMLElement>(
          "[data-metro-secondary]",
        ))
          play(sibling, [{ opacity: 1 }, { opacity: 0 }], 140, delay);
        end = Math.max(end, delay + 140);
        continue;
      }
      if (arriving && carry && el === incomingTitle) continue;
      const angle = forwardSide ? 80 : -50;
      const hinge = ((shell ? !arriving : forwardSide) ? -48 : 48) - 240;
      const z = shell && !arriving ? 50 : 100;
      const origin = `${frame.width / 2 - x}px ${frame.height / 2 - y}px`;
      const frames = sampled((t) => {
        const degrees = angle * (arriving ? exit(1 - t) : exit(t));
        return {
          transformOrigin: origin,
          transform: `perspective(${1000 * unit}px) translate3d(${hinge * unit}px,0,${-z * unit}px) rotateY(${degrees}deg) translate3d(${-hinge * unit}px,0,${z * unit}px)`,
          opacity: arriving ? (t === 0 ? 0 : 1) : t === 1 ? 0 : 1,
        };
      });
      play(el, frames, duration, delay);
      if (arriving && restore && el.contains(restore)) {
        play(
          restore,
          sampled((t) => ({
            transform:
              "translateY(" +
              -20 * unit * exponential(1 - t, 2) +
              "px) rotateX(" +
              90 * exponential(1 - t, 2) +
              "deg)",
          })),
          200,
          delay,
        );
      }
      end = Math.max(end, delay + duration);
    }
    return end;
  }
  const split = turn(oldPane, from, false, 0);
  turn(newPane, to, true, split);
  if (carry && incomingTitle) {
    play(
      incomingTitle,
      sampled((t) => {
        const progress = Math.max(0, (t * 350 - 100) / 250);
        const y =
          t * 350 < 100
            ? 240 * exponential(1 - 3.5 * t, 4) - 40
            : -20 * (1 + Math.cos(Math.PI * progress));
        return {
          transformOrigin: "bottom left",
          transform:
            "translateY(" +
            y * unit +
            "px) rotateX(" +
            50 * exponential(1 - t, 2.3) +
            "deg) scale(" +
            (1 + 0.5 * (1 - t) ** 2) +
            ")",
          opacity: 1 - exponential(Math.max(0, 1 - 2.1 * t), 2.3),
        };
      }),
      350,
      split,
    );
  }
  if (restore && oldTitle) {
    play(
      oldTitle,
      sampled((t) => ({
        transform: "scale(" + (1 - 0.15 * exponential(t, 2.3)) + ")",
        opacity: exponential(1 - t, 4),
      })),
      300,
    );
  }
  return animations;
}

/** Keep the previous keyed view mounted until its exit completes. */
export class MetroTransition extends Component<Props, State> {
  state: State = { current: this.props, previous: null };
  private root = createRef<HTMLDivElement>();
  private running: Animation[] = [];
  private selected: Element | null = null;
  private positions = new Map<string, number>();
  static getDerivedStateFromProps(next: Props, state: State): State {
    return {
      current: next,
      previous:
        state.current.viewKey !== next.viewKey ? state.current : state.previous,
    };
  }
  private clear() {
    for (const animation of this.running) animation.cancel();
    this.running = [];
  }
  componentWillUnmount() {
    this.clear();
  }
  componentDidUpdate(prev: Props, prevState: State) {
    const { current, previous } = this.state;
    if (!previous) {
      this.clear();
      if (prevState.previous) {
        this.root.current
          ?.querySelector<HTMLElement>("[data-metro-autofocus]")
          ?.focus({ preventScroll: true });
      }
      return;
    }
    if (prev.viewKey === current.viewKey) return;
    this.clear();
    const [outgoing, incoming] = Array.from(
      this.root.current!.children,
    ) as HTMLElement[];
    const back = this.props.direction === "back";
    if (back) {
      incoming.scrollTop = this.positions.get(current.viewKey) ?? 0;
      this.positions.delete(current.viewKey);
    } else if (outgoing.scrollTop)
      this.positions.set(previous.viewKey, outgoing.scrollTop);
    else this.positions.delete(previous.viewKey);
    const speed = this.props.speed ?? 1;
    const target = this.selected;
    this.selected = null;
    if (
      !Number.isFinite(speed) ||
      speed <= 0 ||
      !incoming.animate ||
      !incoming.offsetWidth ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      this.setState({ previous: null });
      return;
    }
    const batch = transition(
      outgoing,
      incoming,
      previous,
      current,
      back,
      target,
      speed,
    );
    this.running = batch;
    Promise.allSettled(batch.map((a) => a.finished)).then(() => {
      if (this.running === batch) this.setState({ previous: null });
    });
  }
  render() {
    const { previous, current } = this.state;
    return (
      <div
        ref={this.root}
        className={cn(
          "relative isolate w-full overflow-hidden",
          this.props.className,
        )}
        aria-busy={!!previous}
        onClickCapture={(e) => {
          this.selected = e.target as Element;
        }}
      >
        {[previous, current].map(
          (view) =>
            view && (
              <div
                key={view.viewKey}
                data-metro-pane={view.viewKey}
                inert={!!previous}
                aria-hidden={view === previous || undefined}
                className={cn(
                  "h-full w-full overflow-x-hidden overflow-y-auto overscroll-contain [scrollbar-width:none]",
                  view === previous && "absolute inset-0",
                )}
              >
                <div className="flow-root min-h-full">{view.children}</div>
              </div>
            ),
        )}
      </div>
    );
  }
}
