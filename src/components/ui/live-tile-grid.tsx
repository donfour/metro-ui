"use client";
import {
  useRef,
  useState,
  useLayoutEffect,
  useEffect,
  type ReactNode,
  type PointerEvent,
} from "react";
import { bindDrag, createAutoScroll } from "@ui-sdk/core";
import { ArrowDownLeft, ArrowUpRight, PinOff } from "lucide-react";

export type TileSize = "small" | "medium" | "wide";
export type TileItem = { id: string; size: TileSize; sizes?: TileSize[] };
type Rect = { x: number; y: number; w: number; h: number };
export function layoutTiles(items: TileItem[], columns: number) {
  const cells = new Set<number>();
  return items.map(({ size }) => {
    const w = size === "wide" ? 4 : size === "medium" ? 2 : 1,
      h = size === "small" ? 1 : 2;
    for (let p = 0; ; p++) {
      const x = p % columns,
        y = Math.floor(p / columns);
      if (x + w > columns) continue;
      const keys = Array.from(
        { length: w * h },
        (_, i) => p + (i % w) + Math.floor(i / w) * columns,
      );
      if (keys.some((k) => cells.has(k))) continue;
      keys.forEach((k) => cells.add(k));
      return { x, y, w, h };
    }
  });
}
function move(items: TileItem[], from: number, to: number) {
  const result = items.slice();
  result.splice(to, 0, ...result.splice(from, 1));
  return result;
}
type Props = {
  items: TileItem[];
  columns?: 4 | 6;
  onChange: (tiles: TileItem[]) => void;
  children: (item: TileItem, editing: boolean) => ReactNode;
  onGroup?: (from: string, to: string) => void;
  onEdit?: (value: boolean) => void;
  expanded?: string;
  folder?: ReactNode;
  label?: (id: string) => string;
};
export function LiveTileGrid({
  items,
  columns = 4,
  onChange,
  onGroup,
  onEdit,
  children,
  expanded,
  folder,
  label = (id) => id,
}: Props) {
  const root = useRef<HTMLDivElement>(null),
    cleanup = useRef<() => void>(() => {}),
    previous = useRef(new Map<string, Rect>());
  const [selected, select] = useState(""),
    [preview, show] = useState<TileItem[] | null>(null);
  const [merge, setMerge] = useState(""),
    [message, say] = useState("");
  const block = useRef(false);
  const follow = useRef<(() => void) | null>(null);
  const list = preview ?? items;
  const split = expanded ? list.findIndex((i) => i.id === expanded) + 1 : 0;
  const layout = layoutTiles(split ? list.slice(0, split) : list, columns);
  const bottom = Math.max(0, ...layout.map((r) => r.y + r.h));
  if (split)
    layout.push(
      ...layoutTiles(list.slice(split), columns).map((r) => ({
        ...r,
        y: r.y + bottom + 1,
      })),
    );
  const track = 100 / (columns + ((columns - 1) * 12) / 99);
  const gap = (track * 12) / 99;
  const rowHeight = track + "cqw";
  const end = Math.max(0, ...layout.map((r) => r.y + r.h));
  function edit(id: string) {
    select(id);
    onEdit?.(!!id);
  }
  function stop() {
    cleanup.current();
    show(null);
    setMerge("");
    edit("");
  }
  useEffect(() => () => cleanup.current(), []);
  useLayoutEffect(() => {
    const grid = root.current!;
    const boxes = new Map<string, Rect>();
    for (const node of grid.querySelectorAll<HTMLElement>(
      ":scope > [data-cell]",
    )) {
      const id = node.dataset.cell!;
      const r = {
        x: node.offsetLeft,
        y: node.offsetTop,
        w: node.offsetWidth,
        h: node.offsetHeight,
      };
      boxes.set(id, r);
      const old = previous.current.get(id);
      if (
        !old ||
        node.hasAttribute("data-dragging") ||
        matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        continue;
      if (old.x !== r.x || old.y !== r.y || old.w !== r.w)
        node.animate(
          [
            {
              transformOrigin: "0 0",
              transform:
                "translate(" +
                (old.x - r.x) +
                "px," +
                (old.y - r.y) +
                "px) scale(" +
                old.w / r.w +
                "," +
                old.h / r.h +
                ")",
            },
            { transformOrigin: "0 0", transform: "none" },
          ],
          { duration: 250, easing: "ease-out" },
        );
    }
    previous.current = boxes;
    follow.current?.();
  }, [list, columns, expanded]);
  function press(e: PointerEvent<HTMLDivElement>, id: string) {
    if (
      !e.isPrimary ||
      e.button !== 0 ||
      (e.target as Element).closest("[data-tool]")
    )
      return;
    block.current = false;
    cleanup.current();
    const grid = root.current!,
      el = e.currentTarget,
      origin = el.getBoundingClientRect();
    const pane =
      grid.closest<HTMLElement>("[data-metro-pane]") ?? grid.parentElement!;
    const down = e.nativeEvent,
      start = pane.scrollTop;
    let held = selected === id,
      dragging = false,
      moved = false,
      draft = items;
    const from = items.findIndex((t) => t.id === id);
    const bounds = Array.from(
      grid.querySelectorAll<HTMLElement>(":scope > [data-cell]"),
      (n) => n.getBoundingClientRect(),
    );
    function lift() {
      held = true;
      block.current = true;
      edit(id);
      say(label(id) + " picked up");
      el.querySelector("button")?.focus({ preventScroll: true });
    }
    const delay = window.setTimeout(() => {
      if (!moved) lift();
    }, 500);
    let latestX = down.clientX,
      latestY = down.clientY,
      target = "",
      hover = "",
      pending = 0;
    function place() {
      el.style.translate = "none";
      const base = el.getBoundingClientRect();
      el.style.translate =
        latestX -
        down.clientX +
        origin.left -
        base.left +
        "px " +
        (latestY - down.clientY + origin.top - base.top) +
        "px";
    }
    function position() {
      place();
      const to = bounds.findIndex(
        (r) =>
          latestX >= r.left &&
          latestX <= r.right &&
          latestY >= r.top + start - pane.scrollTop &&
          latestY <= r.bottom + start - pane.scrollTop,
      );
      if (to < 0 || to === from) {
        clearTimeout(pending);
        hover = target = "";
        setMerge("");
        if (to === from) {
          draft = items;
          show(null);
        }
        return;
      }
      const other = items[to].id;
      if (hover === other) return;
      clearTimeout(pending);
      hover = other;
      target = "";
      setMerge("");
      draft = move(items, from, to);
      show(draft);
      if (onGroup && !expanded && !id.startsWith("folder:"))
        pending = window.setTimeout(() => {
          target = other;
          show(null);
          setMerge(other);
          say("Group with " + label(other));
        }, 550);
    }
    const scroll = createAutoScroll({ ignore: () => el, onScroll: position });
    function clear() {
      follow.current = null;
      clearTimeout(delay);
      clearTimeout(pending);
      scroll.stop();
      el.style.removeProperty("translate");
      el.style.removeProperty("z-index");
      el.removeAttribute("data-dragging");
    }
    const unbind = bindDrag(el, down, {
      threshold: 8,
      cancelOnEscape: true,
      onMove: ({ x, y }) => {
        moved = true;
        clearTimeout(delay);
        if (!held) {
          if (
            e.pointerType === "touch" &&
            Math.abs(y - down.clientY) > Math.abs(x - down.clientX)
          )
            pane.scrollTop = start + down.clientY - y;
          return;
        }
        dragging = true;
        block.current = true;
        follow.current = place;
        el.setAttribute("data-dragging", "");
        el.style.zIndex = "10";
        latestX = x;
        latestY = y;
        position();
        scroll.update(x, y);
      },
      onEnd: (_, cancelled) => {
        clear();
        show(null);
        setMerge("");
        if (cancelled) {
          edit("");
          say("Move cancelled");
          return;
        }
        if (dragging) {
          if (target) {
            onGroup?.(id, target);
            edit("");
          } else {
            onChange(draft);
            say(
              label(id) +
                " moved to position " +
                (draft.findIndex((t) => t.id === id) + 1),
            );
          }
        }
      },
    });
    cleanup.current = () => {
      unbind();
      clear();
    };
  }
  return (
    <div className="w-full [container-type:inline-size]">
      <div
        ref={root}
        data-editing={selected || undefined}
        className="relative grid w-full select-none [-webkit-touch-callout:none]"
        style={{
          gridTemplateColumns: "repeat(" + columns + ",minmax(0,1fr))",
          gap: gap + "cqw",
          gridTemplateRows: split
            ? "repeat(" +
              bottom +
              ", " +
              rowHeight +
              ") auto " +
              (end > bottom + 1
                ? "repeat(" + (end - bottom - 1) + ", " + rowHeight + ")"
                : "")
            : "repeat(" + Math.max(end, 1) + ", " + rowHeight + ")",
        }}
        onClick={(e) => {
          if (e.target === root.current) stop();
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.preventDefault();
            stop();
          }
        }}
      >
        {list.map((item, i) => {
          const { id, size } = item,
            r = layout[i],
            active = selected === id;
          const sizes = item.sizes ?? ["small", "medium", "wide"];
          const next = sizes[(sizes.indexOf(size) + 1) % sizes.length];
          return (
            <div
              key={id}
              data-cell={id}
              className="relative min-w-0 min-h-0 touch-none [&_img]:pointer-events-none"
              style={{
                gridColumn: r.x + 1 + " / span " + r.w,
                gridRow: r.y + 1 + " / span " + r.h,
                zIndex: active ? 3 : undefined,
                opacity: selected && !active && merge !== id ? 0.55 : 1,
                outline: merge === id ? "3px solid currentColor" : undefined,
              }}
              onPointerDown={(e) => press(e, id)}
              onContextMenu={(e) => {
                e.preventDefault();
                edit(id);
              }}
              onClickCapture={(e) => {
                if ((e.target as Element).closest("[data-tool]")) return;
                if (block.current || selected) {
                  e.preventDefault();
                  e.stopPropagation();
                  if (!block.current) edit(active ? "" : id);
                  block.current = false;
                }
              }}
              onKeyDown={(e) => {
                if ((e.target as Element).closest("[data-tool]")) return;
                if (e.key === " " || e.key === "ContextMenu") {
                  e.preventDefault();
                  block.current = false;
                  edit(active ? "" : id);
                  say(label(id) + (active ? " dropped" : " picked up"));
                  return;
                }
                if (!active) return;
                const dx =
                    Number(e.key === "ArrowRight") -
                    Number(e.key === "ArrowLeft"),
                  dy =
                    Number(e.key === "ArrowDown") - Number(e.key === "ArrowUp");
                if (!dx && !dy) return;
                e.preventDefault();
                const near = layout
                  .map((v, j) => {
                    const x = v.x + v.w / 2 - r.x - r.w / 2,
                      y = v.y + v.h / 2 - r.y - r.h / 2;
                    return {
                      j,
                      d: x * dx + y * dy,
                      side: Math.abs(x * dy - y * dx),
                    };
                  })
                  .filter((v) => v.d > 0)
                  .sort((a, b) => a.d + 2 * a.side - b.d - 2 * b.side)[0];
                if (!near) return;
                if (e.shiftKey && onGroup && !id.startsWith("folder:")) {
                  onGroup(id, items[near.j].id);
                  edit("");
                  return;
                }
                onChange(move(items, i, near.j));
                say(label(id) + " moved to position " + (near.j + 1));
              }}
            >
              {children(item, !!selected)}
              {active && (
                <>
                  <button
                    data-tool="unpin"
                    className="absolute -right-2 -top-2 z-10 flex size-9 items-center justify-center rounded-full border-[3px] border-white bg-black p-0 text-white"
                    aria-label={"Unpin " + label(id)}
                    onClick={() => {
                      onChange(items.filter((t) => t.id !== id));
                      stop();
                    }}
                  >
                    <PinOff size="70%" />
                  </button>
                  {sizes.length > 1 && (
                    <button
                      data-tool="resize"
                      className="absolute -right-2 -bottom-2 z-10 flex size-9 items-center justify-center rounded-full border-[3px] border-white bg-black p-0 text-white"
                      aria-label={"Resize " + label(id) + " to " + next}
                      onClick={() =>
                        onChange(
                          items.map((t) =>
                            t.id === id ? { ...t, size: next } : t,
                          ),
                        )
                      }
                    >
                      {next === "small" ? (
                        <ArrowDownLeft size="100%" />
                      ) : (
                        <ArrowUpRight size="100%" />
                      )}
                    </button>
                  )}
                </>
              )}
            </div>
          );
        })}
        {split > 0 && (
          <div style={{ gridColumn: "1/-1", gridRow: bottom + 1 }}>
            {folder}
          </div>
        )}
        <span className="sr-only" aria-live="polite">
          {message}
        </span>
      </div>
    </div>
  );
}
