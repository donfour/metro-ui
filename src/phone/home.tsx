import { ArrowRight, ArrowUp, ChevronUp } from "lucide-react";
import { useState, useEffect, useRef, useReducer, type ReactNode } from "react";
import { LiveTile } from "../components/ui/live-tile";
import { LiveTileGrid, type TileItem } from "../components/ui/live-tile-grid";
import { weatherAppearance } from "./weather";
import { TileFlip } from "../components/ui/tile-flip";
import { apps, colors, friends, units, go, type AppName } from "./data";
import { type Board, type Forecast, type Appointment, timeText } from "./model";

// Flip one cell at a time. The incoming portrait must be off the tile until
// the outgoing portrait has finished its turn and can rejoin the queue.
function PeopleMosaic({ wide, paused }: { wide: boolean; paused: boolean }) {
  const slots = wide ? [8, 0, 5, 6, 3, 16, 10] : [4, 0, 5, 3, 2, 7];
  const [{ visible, waiting, active }, advance] = useReducer(
    (state: {
      visible: typeof friends;
      waiting: typeof friends;
      active: number;
    }) => {
      const { visible, waiting, active } = state;
      const next = [...visible];
      next[active] = waiting[0];
      return {
        visible: next,
        waiting: [...waiting.slice(1), visible[active]],
        active: (active + 1) % visible.length,
      };
    },
    {
      visible: friends.slice(0, slots.length),
      waiting: friends.slice(slots.length),
      active: 0,
    },
  );
  const portrait = (person: (typeof friends)[number]) => (
    <img
      key={person.portrait}
      className="size-full object-cover"
      alt=""
      src={person.portrait}
    />
  );
  return (
    <span
      className="mosaic h-full"
      style={{ gridTemplateColumns: wide ? "repeat(6,1fr)" : undefined }}
    >
      {Array.from({ length: wide ? 18 : 9 }, (_, i) => {
        const slot = slots.indexOf(i);
        if (slot < 0) return <span key={i}>{i === 1 && apps.People}</span>;
        if (slot === active && waiting.length)
          return (
            <TileFlip
              key={i}
              kind="people"
              paused={paused}
              interval={[2200, 4200]}
              frames={[portrait(visible[slot]), portrait(waiting[0])]}
              onAdvance={advance}
            />
          );
        return <span key={i}>{portrait(visible[slot])}</span>;
      })}
    </span>
  );
}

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
    if (!wall) return;
    // Crop one continuous photo to the screen, including the parallax travel.
    const image = new Image();
    function scroll() {
      if (!image.naturalWidth) return;
      const parent = pane.getBoundingClientRect();
      const extra = parent.width / 3;
      const height = parent.height + extra;
      const scale = Math.max(
        parent.width / image.naturalWidth,
        height / image.naturalHeight,
      );
      const width = image.naturalWidth * scale;
      const fullHeight = image.naturalHeight * scale;
      const travel =
        (pane.scrollTop / Math.max(1, pane.scrollHeight - pane.clientHeight)) *
        extra;
      const left = parent.left + (parent.width - width) / 2;
      const top = parent.top + (height - fullHeight) / 2 - travel;
      el.querySelectorAll<HTMLElement>("[data-wall]").forEach((t) => {
        const r = t.getBoundingClientRect();
        t.style.backgroundSize = width + "px " + fullHeight + "px";
        t.style.backgroundPosition =
          left - r.left + "px " + (top - r.top) + "px";
      });
    }
    image.onload = scroll;
    image.src = wall;
    const observer = new ResizeObserver(scroll);
    observer.observe(el);
    scroll();
    pane.addEventListener("scroll", scroll);
    return () => {
      image.onload = null;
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
  const { Icon: WeatherIcon, photo } = weatherAppearance(weather);
  const weatherStyle = {
    backgroundImage: `linear-gradient(#0009, #0006 55%, #0009), url("${import.meta.env.BASE_URL}phone-assets/sky-${photo}.webp")`,
    backgroundSize: "cover",
    backgroundPosition: "center",
  };
  function preview({ id, size }: TileItem) {
    const name = id as AppName;
    return (
      <span
        key={id}
        data-preview={id}
        className="aspect-square grid place-items-center overflow-hidden [&>svg]:size-4/5"
        style={
          name === "Weather" ? weatherStyle : { backgroundColor: colors[name] }
        }
      >
        {name === "Weather" ? (
          <WeatherIcon />
        ) : name === "Photos" ? (
          <img src={photos[0]} alt="" className="size-full object-cover" />
        ) : name === "People" && size !== "small" ? (
          <PeopleMosaic wide={false} paused={paused} />
        ) : (
          apps[name]
        )}
      </span>
    );
  }
  function display(item: TileItem) {
    const { id, size } = item,
      name = id as AppName,
      folder = board.groups[id];
    const count = counts[name] || 0,
      small = size === "small",
      wide = size === "wide";
    const useWall =
      !!wall &&
      name !== "Weather" &&
      name !== "Photos" &&
      (name !== "People" || small);
    const icon = (
      <span className="symbol">
        {name === "Weather" ? <WeatherIcon /> : apps[name]}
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
          <span className="grid grid-cols-3 gap-1 aspect-square h-4/5 content-center">
            {folder.tiles.slice(0, 9).map(preview)}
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
    } else if (name === "Photos")
      face = small ? (
        <img src={photos[0]} alt="" />
      ) : (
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
      face = <PeopleMosaic key={size} wide={wide} paused={paused} />;
    else if (name === "Weather" && !small)
      face = (
        <span className="conditions">
          <span className="block truncate">{weather.city}</span>
          <span className="flex items-center">
            <WeatherIcon />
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
        data-wall={useWall || undefined}
        style={
          name === "Weather"
            ? weatherStyle
            : {
                backgroundColor: colors[name],
                backgroundImage: useWall
                  ? 'linear-gradient(#0005,#0005),url("' + wall + '")'
                  : undefined,
              }
        }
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
