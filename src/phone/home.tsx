import { ArrowRight, ArrowUp, ChevronUp } from "lucide-react";
import { useState, useEffect, useRef, type ReactNode } from "react";
import { LiveTile } from "../components/ui/live-tile";
import { LiveTileGrid, type TileItem } from "../components/ui/live-tile-grid";
import { ConditionsIcon } from "./weather";
import { TileFlip } from "../components/ui/tile-flip";
import { apps, colors, friends, units, go, type AppName } from "./data";
import { type Board, type Forecast, type Appointment, timeText } from "./model";

export function Home({
  photos,
  now,
  counts,
  fahrenheit,
  board,
  save,
  more,
  wall,
  pause,
  weather,
  next,
  notes,
  alarm,
  track,
  onEdit,
}: {
  photos: string[];
  now: Date;
  counts: Partial<Record<AppName, number>>;
  fahrenheit: boolean;
  board: Board;
  save: (b: Board) => void;
  more: boolean;
  wall?: string;
  pause: boolean;
  weather: Forecast;
  next?: Appointment;
  notes: string;
  alarm: string;
  track?: string;
  onEdit: (edit: boolean) => void;
}) {
  const [expanded, expand] = useState(""),
    [editing, edit] = useState(false),
    [version, reset] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const group = board.groups[expanded];
  useEffect(() => {
    if (expanded && !group) {
      expand("");
      onEdit(false);
    }
  }, [expanded, group, onEdit]);
  const paused = pause || editing || !!group;
  function change(v: boolean) {
    edit(v);
    onEdit(v || !!expanded);
  }
  useEffect(() => {
    const el = root.current!,
      pane = el.closest<HTMLElement>("[data-metro-pane]")!;
    function scroll() {
      if (!wall) return;
      const parent = pane.getBoundingClientRect();
      el.querySelectorAll<HTMLElement>("[data-wall]").forEach((t) => {
        const r = t.getBoundingClientRect();
        t.style.backgroundSize =
          parent.width + "px " + (parent.height + parent.width / 3) + "px";
        const travel =
          ((pane.scrollTop /
            Math.max(1, pane.scrollHeight - pane.clientHeight)) *
            parent.width) /
          3;
        t.style.backgroundPosition =
          parent.left - r.left + "px " + (parent.top - r.top - travel) + "px";
      });
    }
    const observer = new ResizeObserver(scroll);
    observer.observe(el);
    scroll();
    pane.addEventListener("scroll", scroll);
    return () => {
      observer.disconnect();
      pane.removeEventListener("scroll", scroll);
    };
  }, [wall, board, expanded, more]);
  useEffect(() => {
    function back(e: Event) {
      if (!editing && !expanded) return;
      e.preventDefault();
      if (!editing) expand("");
      reset((n) => n + 1);
      edit(false);
      onEdit(!!editing && !!expanded);
    }
    window.addEventListener("metro-back", back);
    return () => window.removeEventListener("metro-back", back);
  }, [editing, expanded, onEdit]);
  function groupTiles(id: string, dest: string) {
    const source = board.tiles.find((t) => t.id === id)!,
      target = board.tiles.find((t) => t.id === dest)!;
    const old = board.groups[dest];
    const key = old ? dest : "folder:" + Date.now();
    save({
      tiles: board.tiles
        .filter((t) => t.id !== id)
        .map((t) => (t.id === dest ? { id: key, size: t.size } : t)),
      groups: {
        ...board.groups,
        [key]: {
          title: old?.title ?? "Folder",
          tiles: [...(old?.tiles ?? [target]), source],
        },
      },
    });
  }
  function updateGroup(tiles: TileItem[], out?: TileItem) {
    const groups = { ...board.groups, [expanded]: { ...group, tiles } };
    if (!tiles.length) {
      delete groups[expanded];
      expand("");
      onEdit(false);
    }
    save({
      tiles: [
        ...board.tiles.filter((t) => tiles.length || t.id !== expanded),
        ...(out ? [out] : []),
      ],
      groups,
    });
  }
  function display(item: TileItem) {
    const { id, size } = item,
      name = id as AppName,
      folder = board.groups[id];
    const count = counts[name] || 0,
      small = size === "small",
      wide = size === "wide";
    const accent = wall && !["Photos", "People"].includes(name);
    const icon = (
      <span className="symbol">
        {apps[name]}
        {count > 0 && <b>{count}</b>}
      </span>
    );
    const text = (s: string) => (
      <span className="absolute inset-x-[6%] top-[8%] text-left text-[1.35em] leading-tight line-clamp-3">
        {s}
      </span>
    );
    const flip = (value: string, front: ReactNode = icon) => (
      <TileFlip paused={paused} frames={[front, text(value)]} />
    );
    let face: ReactNode = icon;
    if (folder)
      face =
        expanded === id ? (
          <ChevronUp size="40%" />
        ) : (
          <span className="grid grid-cols-3 gap-1 w-4/5">
            {folder.tiles.slice(0, 9).map((t) => (
              <span
                key={t.id}
                className="aspect-square grid place-items-center [&>svg]:size-4/5"
                style={{
                  background: colors[t.id as AppName] ?? "var(--metro-accent)",
                }}
              >
                {apps[t.id as AppName]}
              </span>
            ))}
          </span>
        );
    else if (name === "Calendar") {
      const day = (
        <span className="day">
          {now.getDate()}
          <span>{now.toLocaleDateString("en-US", { weekday: "short" })}</span>
        </span>
      );
      face =
        !small && next ? (
          <TileFlip
            paused={paused}
            interval={[8000, 11000]}
            frames={[text(next.title + " · " + timeText(next.time)), day]}
          />
        ) : (
          day
        );
    } else if (name === "Photos" && !small)
      face = (
        <TileFlip
          key={photos[0]}
          paused={paused}
          kind="cycle"
          interval={[5000, 7000]}
          frames={photos.map((p) => (
            <img key={p} src={p} alt="" />
          ))}
        />
      );
    else if (name === "People" && !small)
      face = (
        <span
          className="mosaic h-full"
          style={{ gridTemplateColumns: wide ? "repeat(6,1fr)" : undefined }}
        >
          {Array.from({ length: wide ? 18 : 9 }, (_, i) =>
            i === 1 ? (
              <span key={i}>{apps.People}</span>
            ) : i === 6 || i === 8 ? (
              <span key={i} />
            ) : (
              <TileFlip
                key={i}
                kind="people"
                paused={paused}
                interval={[2200 + 2000 * i, 4200 + 2300 * i]}
                frames={friends.map((_, j) => (
                  <img
                    key={j}
                    className="size-full object-cover"
                    alt=""
                    src={
                      friends[(([1, 0, 4, 2, 3, 0, 0, 5, 0][i] ?? i) + j) % 6]
                        .portrait
                    }
                  />
                ))}
              />
            ),
          )}
        </span>
      );
    else if (name === "Weather" && !small)
      face = (
        <span className="conditions">
          <span className="block truncate">{weather.city}</span>
          <span className="flex items-center">
            <ConditionsIcon summary={weather.summary} />
            {units(fahrenheit, weather.temp)}
          </span>
        </span>
      );
    else if (name === "Notes" && !small && notes) face = flip(notes);
    else if (name === "Clock" && !small && alarm) face = flip(alarm);
    else if (name === "Music" && !small && track) face = flip(track);
    return (
      <LiveTile
        aria-label={folder?.title ?? name}
        size={size}
        data-wall={accent || undefined}
        style={{
          backgroundColor: colors[name],
          backgroundImage: accent
            ? 'linear-gradient(#0003,#0003),url("' + wall + '")'
            : undefined,
        }}
        className={"wp-tile " + size + " " + (folder ? "folder" : name)}
        onClick={() => {
          if (folder) {
            expand(expanded === id ? "" : id);
            onEdit(expanded !== id);
          } else go(name);
        }}
      >
        {face}
        {!small && <span className="caption">{folder?.title ?? name}</span>}
      </LiveTile>
    );
  }
  return (
    <div className={"wp-start" + (more ? " more" : "")} ref={root}>
      <LiveTileGrid
        key={version}
        columns={more ? 6 : 4}
        items={board.tiles}
        label={(id) => board.groups[id]?.title ?? id}
        onChange={(tiles) =>
          save({
            tiles,
            groups: Object.fromEntries(
              Object.entries(board.groups).filter(([k]) =>
                tiles.some((t) => t.id === k),
              ),
            ),
          })
        }
        onEdit={change}
        onGroup={groupTiles}
        expanded={expanded}
        folder={
          group && (
            <div className="folder-tray border-y-2 py-4">
              <input
                aria-label="Folder name"
                className="text-2xl w-full mb-4"
                value={group.title}
                onChange={(e) =>
                  save({
                    ...board,
                    groups: {
                      ...board.groups,
                      [expanded]: { ...group, title: e.target.value },
                    },
                  })
                }
              />
              <LiveTileGrid
                items={group.tiles}
                columns={more ? 6 : 4}
                onChange={updateGroup}
                onEdit={change}
              >
                {display}
              </LiveTileGrid>
              {group.tiles.map((t) => (
                <button
                  className="mr-4 mt-4 inline-flex items-center"
                  key={t.id}
                  aria-label={"Move " + t.id + " out of folder"}
                  onClick={() =>
                    updateGroup(
                      group.tiles.filter((i) => i !== t),
                      t,
                    )
                  }
                >
                  <ArrowUp size={16} />
                  {t.id}
                </button>
              ))}
            </div>
          )
        }
      >
        {display}
      </LiveTileGrid>
      <button data-metro-item className="all-apps" onClick={() => go("Apps")}>
        all apps <ArrowRight />
      </button>
    </div>
  );
}
