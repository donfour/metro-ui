import { useState, useEffect, useRef, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowLeft,
  Search,
  Check,
  Send,
  ChevronLeft,
  ChevronRight,
  Star,
} from "lucide-react";
import { MetroTransition } from "../components/ui/metro-transition";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Switch } from "../components/ui/switch";
import {
  Pivot,
  PivotList,
  PivotContent,
  PivotTrigger,
} from "../components/ui/pivot";
import { accents } from "../palette";
import {
  apps,
  mailItems,
  initialPhotos,
  readRoute,
  go,
  friends,
  contactIds,
  peopleByName,
  type AppName,
} from "./data";
import { Home } from "./home";
import { Clock, Music, Calculator } from "./tools";
import { SystemTray } from "../components/ui/system-tray";
import { LockScreen } from "../components/ui/lock-screen";
import { PhotoViewer } from "../components/ui/photo-viewer";
import { Toast } from "../components/ui/toast";
import { AppList, BackKey, SystemPanel, type Task, type Layer } from "./shell";
import { usePhotos, CameraView } from "./media";
import { Weather, forecast } from "./weather";
import { Agenda } from "./agenda";
import {
  useSaved,
  startBoard,
  makeTile,
  sample,
  timeText,
  localDate,
  type Appointment,
} from "./model";
import "./phone.css";

function Views({ items }: { items: Record<string, ReactNode> }) {
  return (
    <Pivot
      defaultValue={history.state?.pivot ?? Object.keys(items)[0]}
      onValueChange={(pivot) =>
        history.replaceState({ ...history.state, pivot }, "")
      }
    >
      <PivotList data-metro-item>
        {Object.keys(items).map((name) => (
          <PivotTrigger key={name} value={name}>
            {name}
          </PivotTrigger>
        ))}
      </PivotList>
      {Object.entries(items).map(([name, body]) => (
        <PivotContent key={name} value={name}>
          {body}
        </PivotContent>
      ))}
    </Pivot>
  );
}
const defaultAppearance = {
  accent: "Cyan",
  wall: -1,
  lockPhoto: 0,
  columns: false,
  light: false,
};

function Phone() {
  const [{ page, id }, route] = useState(readRoute);
  const [now, tick] = useState(new Date());
  const [accent, select] = useState(
    localStorage.getItem("phone.theme") || defaultAppearance.accent,
  );
  const [fahrenheit, convert] = useState(
    localStorage.getItem("phone.units") === "F",
  );
  const [seen, mark] = useState<string[]>([]);
  const { photos, update, error } = usePhotos();
  const [cover, pin] = useSaved("cover", 0);
  const [wall, background] = useSaved("wall", defaultAppearance.wall);
  const [lockPhoto, lockImage] = useSaved(
    "lockPhoto",
    defaultAppearance.lockPhoto,
  );
  const [board, save] = useSaved("start.v1", startBoard);
  const [more, columns] = useSaved("columns", defaultAppearance.columns);
  const [light, changeTheme] = useSaved("light", defaultAppearance.light);
  const [weather, setWeather] = useSaved("forecast", sample);
  const [events, add] = useSaved<Appointment[]>("appointments", []);
  const sorted = events.slice().sort((a, b) => a.time.localeCompare(b.time));
  const next = sorted.find((ev) => +new Date(ev.time) > +now - 60000);
  const [alarm, setAlarm] = useSaved("alarm", "");
  const [track, setTrack] = useSaved("track", "");
  const [volume, adjust] = useSaved("volume", 15);
  const [layer, open] = useState<Layer>("");
  const [focusUnlock, setFocusUnlock] = useState(false);
  const pullCenter = useRef<((distance: number) => void) | null>(null);
  const [pulling, setPulling] = useState(false);
  const [menu, context] = useState<AppName>("Phone");
  const [haptics, vibrate] = useSaved("haptics", false);
  const [editing, editMode] = useState(false);
  const [toast, notify] = useState("");
  const [dismissed, dismiss] = useState<string[]>([]);
  const [active, setActive] = useState(true);
  const tasks = useRef(new Map<string, Task>());
  // A task is the most recent page in an app. Keep the underlying list position
  // and Pivot separately so Back can return from a resumed detail screen.
  const positions = useRef(
    new Map<string, { pivot?: string; scroll: number }>(),
  );
  const [taskList, listTasks] = useState<Task[]>([]);
  const trail = useRef<string[]>([]);
  const currentPath = useRef("");
  const resumeTask = useRef<Task | null>(null);
  const [drafts, storeDrafts] = useState<Record<number, string>>({});
  const draft = drafts[id] ?? "";
  const type = (text: string) => storeDrafts((old) => ({ ...old, [id]: text }));
  const pinned =
    board.tiles.some((t) => t.id === menu) ||
    Object.values(board.groups).some((g) => g.tiles.some((t) => t.id === menu));
  const resetTrigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (layer !== "reset") return;
    return () => resetTrigger.current?.focus({ preventScroll: true });
  }, [layer]);
  // A standalone launch should not focus the full-screen Unlock button.
  function lockPhone(fromKeyboard: boolean) {
    setFocusUnlock(fromKeyboard);
    open("lock");
  }
  function resetDemo() {
    save(startBoard);
    select(defaultAppearance.accent);
    columns(defaultAppearance.columns);
    changeTheme(defaultAppearance.light);
    background(defaultAppearance.wall);
    lockImage(defaultAppearance.lockPhoto);
    open("");
    go("Start");
  }
  function togglePin() {
    const groups = { ...board.groups };
    for (const [k, g] of Object.entries(groups)) {
      const tiles = g.tiles.filter((t) => t.id !== menu);
      if (tiles.length) groups[k] = { ...g, tiles };
      else delete groups[k];
    }
    save({
      tiles: pinned
        ? board.tiles.filter(
            (t) =>
              t.id !== menu && (!t.id.startsWith("folder:") || groups[t.id]),
          )
        : [...board.tiles, makeTile(menu)],
      groups,
    });
    open("");
    go("Start");
  }
  useEffect(() => {
    document.documentElement.classList.toggle("dark", !light);
  }, [light]);
  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => notify(""), 3000);
      return () => clearTimeout(t);
    }
  }, [toast]);
  useEffect(() => {
    function visible() {
      setActive(!document.hidden);
      if (
        !document.hidden &&
        weather.updated &&
        weather.coords &&
        Date.now() - weather.updated > 1800000 &&
        navigator.onLine
      )
        forecast(weather.city, weather.coords)
          .then((d) => setWeather((last) => (last === weather ? d : last)))
          .catch(() => {});
    }
    document.addEventListener("visibilitychange", visible);
    visible();
    return () => document.removeEventListener("visibilitychange", visible);
  }, [weather]);
  useEffect(() => {
    if (alarm && alarm === now.toTimeString().slice(0, 5)) {
      notify("Alarm · " + alarm);
      setAlarm("");
    }
  }, [now, alarm]);
  const lastEvent = useRef("");
  useEffect(() => {
    if (
      next &&
      next.time === localDate(now) + "T" + now.toTimeString().slice(0, 5) &&
      lastEvent.current !== next.time
    ) {
      lastEvent.current = next.time;
      notify(next.title);
    }
  }, [now, next]);
  async function removePhoto() {
    if (await update(image)) {
      const reindex = (n: number, fallback: number) =>
        n === image ? fallback : n > image ? n - 1 : n;
      background(reindex(wall, -1));
      lockImage(reindex(lockPhoto, 0));
      pin(reindex(cover, 0));
      for (const [name, task] of tasks.current)
        if (
          name === "Photos" ||
          name === "Start" ||
          task.path.startsWith("Image")
        )
          tasks.current.delete(name);
    }
  }
  const [query, find] = useState("");
  const [notes, write] = useState(localStorage.getItem("phone.notes") || "");
  const [replies, reply] = useState<Record<number, string[]>>({});

  const [stars, star] = useState<number[]>([1, 3]);
  const scroll = useRef<HTMLDivElement>(null);
  const touch = useRef<[number, number] | null>(null);
  const [direction, setDirection] = useState<"forward" | "back">("forward");
  const pane = () =>
    scroll.current?.querySelector<HTMLElement>("[data-metro-pane]:last-child");

  function taskName(path: string) {
    const name = path.split("/")[0];
    if (name === "Thread") return "Messaging";
    if (name === "Image") return "Photos";
    if (name === "Email") return "Mail";
    if (["Apps", "Search", "Notifications"].includes(name)) return "Start";
    return name;
  }
  function snapshot() {
    const el = pane(),
      path = currentPath.current;
    if (!el || !path) return;
    const preview = el.cloneNode(true) as HTMLElement;
    preview.removeAttribute("inert");
    preview.querySelectorAll("input,textarea").forEach((n) => {
      if (n instanceof HTMLInputElement || n instanceof HTMLTextAreaElement)
        n.value = "";
    });
    const name = taskName(path);
    const task = {
      name,
      path,
      preview,
      scroll: el.scrollTop,
      pivot: el.querySelector<HTMLElement>("[role=tab][aria-selected=true]")
        ?.dataset.pivotValue,
      prior: [...trail.current],
    };
    positions.current.set(path, { pivot: task.pivot, scroll: task.scroll });
    tasks.current.delete(name);
    tasks.current.set(name, task);
  }
  function showTasks() {
    if (layer === "lock" || document.querySelector(".device [aria-modal=true]"))
      return;
    snapshot();
    const recent = Array.from(tasks.current.values()).reverse();
    if (!tasks.current.has("Start"))
      recent.push({ name: "Start", path: "Start", prior: [], scroll: 0 });
    listTasks(recent);
    open("tasks");
  }
  const closed = useRef("");
  function quit(name: string) {
    tasks.current.delete(name);
    for (const path of positions.current.keys())
      if (taskName(path) === name) positions.current.delete(path);
    listTasks((old) => old.filter((item) => item.name !== name));
    if (name === "Messaging") storeDrafts({});
    if (taskName(currentPath.current) === name) {
      closed.current = name;
      go("Start");
    }
  }
  function restore(task: Task) {
    resumeTask.current = task;
    if (task.path === currentPath.current) {
      resumeTask.current = null;
      return;
    }
    location.hash = task.path;
  }
  function resume(name: string) {
    open("");
    const t = tasks.current.get(name);
    if (t) restore(t);
    else go("Start");
  }
  function back() {
    if (layer) {
      if (layer !== "lock") open("");
      return;
    }
    if (!window.dispatchEvent(new Event("metro-back", { cancelable: true })))
      return;
    if (page === "Start") return;
    if (history.state?.restored) {
      const prior = trail.current.slice();
      const path = prior.pop() ?? "Start";
      const task = positions.current.get(path);
      restore({
        name: taskName(path),
        prior,
        path,
        scroll: task?.scroll ?? 0,
        pivot: task?.pivot,
      });
    } else if ((history.state?.depth ?? 0) > 0 && history.length > 1)
      history.back();
    else go("Start");
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.defaultPrevented) return;
      if (layer === "lock") return;
      if (e.key === "Escape") {
        e.preventDefault();
        back();
      }
      if (e.key === "F2") showTasks();
      if (e.key === "F3") lockPhone(true);
      if (e.key === "AudioVolumeUp" || e.key === "AudioVolumeDown") {
        e.preventDefault();
        open("volume");
        adjust((v) =>
          Math.min(30, Math.max(0, v + (e.key === "AudioVolumeUp" ? 1 : -1))),
        );
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  useEffect(() => {
    const change = () => {
      const r = readRoute(),
        path = r.page + (r.id ? "/" + r.id : ""),
        old = currentPath.current,
        task = resumeTask.current;
      if (old && old !== path && closed.current !== taskName(old)) snapshot();
      const existing = history.state?.depth !== undefined;
      const previous = trail.current;
      const prior =
        task?.prior ??
        history.state?.prior ??
        (r.page === "Start" || !old ? [] : [...previous, old]);
      const reverse = (existing || task) && prior.length < previous.length;
      history.replaceState(
        {
          ...history.state,
          depth: prior.length,
          prior,
          ...(task ? { restored: true, pivot: task.pivot } : {}),
        },
        "",
      );
      trail.current = prior;
      currentPath.current = path;
      setDirection(reverse ? "back" : "forward");
      if (!closed.current)
        open(
          !old &&
            !location.hash &&
            matchMedia("(display-mode: standalone)").matches
            ? "lock"
            : "",
        );
      closed.current = "";
      editMode(false);
      notify("");
      route(r);
      find("");
      mark((old) => (old.includes(r.page) ? old : [...old, r.page]));
      document.title = r.page + " · Metro Phone";
    };
    change();
    window.addEventListener("hashchange", change);
    const clock = setInterval(() => tick(new Date()), 1000);
    return () => {
      clearInterval(clock);
      window.removeEventListener("hashchange", change);
    };
  }, []);
  useEffect(() => {
    localStorage.setItem("phone.theme", accent);
    localStorage.setItem("phone.units", fahrenheit ? "F" : "C");
    localStorage.setItem("phone.notes", notes);
  }, [accent, fahrenheit, notes]);
  useEffect(() => {
    const current = pane();
    if (current && resumeTask.current) {
      current.scrollTop = resumeTask.current.scroll;
      resumeTask.current = null;
    } else if (page === "Thread" && current)
      current.scrollTop = current.scrollHeight;
  }, [replies, page, id]);
  const friend = friends[id] ?? friends[0];
  const mail = mailItems[id] ?? mailItems[0];
  const image = photos[id] ? id : 0;
  const counts = {
    Phone: seen.includes("Phone") ? 0 : 1,
    Messaging: seen.includes("Messaging") ? 0 : 3,
    Mail: seen.includes("Mail") ? 0 : 5,
  };
  function list(kind: "Phone" | "People" | "Messaging", subset: number[]) {
    return (
      <div>
        {subset.map((i) => {
          const f = friends[i];
          return (
            <button
              data-metro-item
              className="row"
              key={i}
              onClick={() => go("Thread", i)}
            >
              <img data-metro-secondary src={f.portrait} alt="" />
              <span>
                <span className="block" data-metro-label={f.name}>
                  {f.name}
                </span>
                <small data-metro-secondary>
                  {kind === "Messaging"
                    ? (replies[i]?.at(-1) ?? f.body)
                    : kind === "People"
                      ? "send a message"
                      : (i === 0 ? "missed" : "incoming") + " · " + f.time}
                </small>
              </span>
            </button>
          );
        })}
      </div>
    );
  }
  function screen() {
    switch (page) {
      case "Start":
        return (
          <Home
            photos={[
              photos[cover] ?? photos[0],
              ...photos.filter((_, i) => i !== (photos[cover] ? cover : 0)),
            ]}
            now={now}
            counts={counts}
            fahrenheit={fahrenheit}
            more={more}
            board={board}
            save={save}
            wall={photos[wall]}
            pause={!active || !!layer || pulling}
            weather={weather}
            next={next}
            alarm={alarm}
            track={track}
            notes={notes}
            onEdit={editMode}
          />
        );
      case "Apps":
      case "Search":
        return (
          <>
            <h1 data-metro-item>{page === "Apps" ? "apps" : "search"}</h1>
            <Input
              data-metro-item
              data-metro-autofocus={page === "Search" ? true : undefined}
              autoFocus={page === "Search"}
              placeholder="find an app"
              aria-label="Find an app"
              value={query}
              onChange={(e) => find(e.target.value)}
            />
            <AppList
              query={query}
              showLetters={() => open("letters")}
              menu={(name) => {
                context(name);
                open("menu");
              }}
            />
          </>
        );
      case "Notifications":
        return (
          <>
            <h1 data-metro-item>notifications</h1>
            {Object.entries(counts).map(
              ([name, n]) =>
                n > 0 && (
                  <button
                    data-metro-item
                    className="row"
                    key={name}
                    onClick={() => go(name as AppName)}
                  >
                    {name} · {n} new
                  </button>
                ),
            )}
            {Object.values(counts).every((n) => !n) && (
              <p data-metro-item>No new notifications</p>
            )}
            <Button
              data-metro-item
              className="mt-8"
              onClick={() => go("Settings")}
            >
              all settings
            </Button>
          </>
        );
      case "Phone":
        return (
          <>
            <div data-metro-item className="kicker">
              Phone
            </div>
            <Views
              items={{
                history: list("Phone", contactIds),
                missed: list("Phone", [0]),
                favorites: list("Phone", [0, 1, 2]),
              }}
            />
          </>
        );
      case "Messaging":
        return (
          <>
            <div data-metro-item className="kicker">
              Messaging
            </div>
            <Views
              items={{
                threads: list("Messaging", contactIds),
                favorites: list("Messaging", [0, 1, 2]),
              }}
            />
          </>
        );
      case "People":
        return (
          <>
            <div data-metro-item className="kicker">
              People
            </div>
            <Views
              items={{
                all: list("People", peopleByName),
                recent: list("People", [0, 3, 4]),
                favorites: list("People", [0, 1, 2]),
              }}
            />
          </>
        );
      case "Thread":
        return (
          <>
            <div data-metro-item className="kicker">
              Messaging · local demo
            </div>
            <h1 data-metro-item data-metro-title={friend.name}>
              {friend.name.split(" ")[0]}
            </h1>
            <div data-metro-item className="bubble">
              {friend.body}
            </div>
            {replies[id]?.map((text, i) => (
              <div data-metro-item className="bubble mine" key={i}>
                {text}
              </div>
            ))}
            <form
              data-metro-item
              className="compose"
              onSubmit={(e) => {
                e.preventDefault();
                if (draft.trim()) {
                  reply({
                    ...replies,
                    [id]: [...(replies[id] ?? []), draft.trim()],
                  });
                  type("");
                }
              }}
            >
              <Input
                placeholder="type a message"
                aria-label="Message"
                value={draft}
                onChange={(e) => type(e.target.value)}
              />
              <Button
                type="submit"
                data-metro-item
                size="icon"
                aria-label="Send locally"
              >
                <Send size={18} />
              </Button>
            </form>
          </>
        );
      case "Email":
        return (
          <>
            <div data-metro-item className="kicker">
              Mail
            </div>
            <h2 data-metro-item>{mail[1]}</h2>
            <button
              data-metro-item
              className="row"
              onClick={() =>
                star(
                  stars.includes(id)
                    ? stars.filter((i) => i !== id)
                    : [...stars, id],
                )
              }
            >
              <Star fill={stars.includes(id) ? "currentColor" : "none"} />
              {mail[0]}
            </button>
            <p data-metro-item>{mail[2]}</p>
          </>
        );
      case "Mail": {
        const inbox = (saved: boolean) =>
          mailItems.map(
            ([name, subject], i) =>
              (!saved || stars.includes(i)) && (
                <button
                  key={name}
                  data-metro-item
                  className="row"
                  onClick={() => go("Email", i)}
                >
                  <span>
                    {name}
                    <small>{subject}</small>
                  </span>
                </button>
              ),
          );
        return (
          <>
            <div data-metro-item className="kicker">
              Mail
            </div>
            <Views
              items={{
                inbox: inbox(false),
                starred: stars.length ? inbox(true) : "No starred mail",
              }}
            />
          </>
        );
      }
      case "Photos":
        return (
          <>
            <div data-metro-item className="kicker">
              Photos
            </div>
            <Views
              items={{
                "camera roll": (
                  <div data-metro-item className="gallery">
                    {photos.map((src, i) => (
                      <button
                        aria-label={"Photo " + (i + 1)}
                        key={src}
                        onClick={() => go("Image", i)}
                      >
                        <img src={src} alt="" />
                      </button>
                    ))}
                  </div>
                ),
                albums: (
                  <button
                    data-metro-item
                    className="row"
                    onClick={() => go("Image", 0)}
                  >
                    All photos · {photos.length}
                  </button>
                ),
              }}
            />
          </>
        );
      case "Image":
        return (
          <>
            <div data-metro-item className="kicker">
              Photos · {image + 1} / {photos.length}
            </div>
            <div data-metro-item>
              <PhotoViewer
                key={image}
                src={photos[image]}
                alt="Selected photo"
                onStep={(delta) =>
                  go("Image", (image + photos.length + delta) % photos.length)
                }
              />
            </div>
            <div data-metro-item className="flex items-center justify-between">
              <button
                aria-label="Previous photo"
                onClick={() =>
                  go("Image", (image + photos.length - 1) % photos.length)
                }
              >
                <ChevronLeft size={34} />
              </button>
              <Button
                onClick={() => {
                  pin(image);
                  if (
                    !board.tiles.some((t) => t.id === "Photos") &&
                    !Object.values(board.groups).some((g) =>
                      g.tiles.some((t) => t.id === "Photos"),
                    )
                  )
                    save({
                      ...board,
                      tiles: [...board.tiles, makeTile("Photos")],
                    });
                  go("Start");
                }}
              >
                pin to Start
              </Button>
              <button
                aria-label="Next photo"
                onClick={() => go("Image", (image + 1) % photos.length)}
              >
                <ChevronRight size={34} />
              </button>
            </div>
            {image >= initialPhotos.length && (
              <Button data-metro-item className="mt-5" onClick={removePhoto}>
                delete photo
              </Button>
            )}
            {error && <p>{error}</p>}
          </>
        );
      case "Camera":
        return (
          <CameraView error={error} save={update} active={!layer && active} />
        );
      case "Calendar":
        return <Agenda events={sorted} save={add} notify={notify} />;
      case "Weather":
        return (
          <Weather
            data={weather}
            update={setWeather}
            f={fahrenheit}
            convert={convert}
          />
        );
      case "Settings":
        return (
          <>
            <div data-metro-item className="kicker">
              Settings
            </div>
            <h1 data-metro-item>theme</h1>
            <p data-metro-item>Accent color · {accent}</p>
            <div data-metro-item className="swatches">
              {Object.entries(accents).map(([name, value]) => (
                <button
                  key={name}
                  title={name}
                  aria-label={name}
                  aria-pressed={name === accent}
                  style={{ background: value }}
                  onClick={() => select(name)}
                >
                  {name === accent && <Check />}
                </button>
              ))}
            </div>
            <label data-metro-item className="row justify-between">
              Fahrenheit
              <Switch checked={fahrenheit} onCheckedChange={convert} />
            </label>
            <div data-metro-item className="flex flex-wrap gap-3">
              <Button onClick={() => go("Start")}>show Start</Button>
              <Button
                ref={resetTrigger}
                aria-haspopup="dialog"
                onClick={() => open("reset")}
              >
                reset demo
              </Button>
            </div>
            <div data-metro-item className="settings-extra">
              <label>
                Light background
                <Switch checked={light} onCheckedChange={changeTheme} />
              </label>
              {"vibrate" in navigator && (
                <label>
                  Vibrate on touch
                  <Switch checked={haptics} onCheckedChange={vibrate} />
                </label>
              )}
              <label>
                Show more Tiles
                <Switch checked={more} onCheckedChange={columns} />
              </label>
              <h2>Start background</h2>
              <div className="gallery">
                {photos.map((p, i) => (
                  <button
                    key={p}
                    aria-label={"Background " + (i + 1)}
                    aria-pressed={wall === i}
                    onClick={() => background(i)}
                  >
                    <img src={p} alt="" />
                    {wall === i && <Check />}
                  </button>
                ))}
              </div>
              <Button onClick={() => background(-1)}>remove background</Button>
              <h2>lock screen</h2>
              <div className="gallery">
                {photos.map((p, i) => (
                  <button
                    key={p}
                    aria-label={"Lock photo " + (i + 1)}
                    onClick={() => lockImage(i)}
                  >
                    <img src={p} alt="" />
                    {lockPhoto === i && <Check />}
                  </button>
                ))}
              </div>
              <Button onClick={(e) => lockPhone(e.detail === 0)}>
                lock phone
              </Button>
            </div>
          </>
        );
      case "Music":
        return <Music onTrack={setTrack} volume={volume} />;
      case "Clock":
        return <Clock now={now} alarm={alarm} setAlarm={setAlarm} />;
      case "Calculator":
        return <Calculator />;
      case "Notes":
        return (
          <>
            <h1 data-metro-item>notes</h1>
            <textarea
              data-metro-item
              className="paper"
              aria-label="Notes"
              placeholder="write something..."
              value={notes}
              onChange={(e) => write(e.target.value)}
            />
            <p data-metro-item>Saved on this device</p>
          </>
        );
    }
  }
  return (
    <div
      onClickCapture={() => {
        if (haptics) navigator.vibrate?.(10);
      }}
      className={"device" + (light ? " light" : "")}
      style={{ "--metro-accent": accents[accent] } as React.CSSProperties}
    >
      <SystemTray
        inert={layer === "lock"}
        now={now}
        onOpen={() => open("center")}
        onPull={(distance) => {
          pullCenter.current?.(distance);
          setPulling(distance > 0);
        }}
      />
      <div
        className="screen"
        inert={!!layer}
        ref={scroll}
        onTouchStart={(e) => {
          const t = e.touches[0];
          touch.current =
            e.touches.length === 1 ? [t.clientX, t.clientY] : null;
        }}
        onTouchEnd={(e) => {
          if (
            editing ||
            !touch.current ||
            scroll.current?.firstElementChild?.ariaBusy === "true"
          )
            return;
          const [x, y] = touch.current;
          touch.current = null;
          const t = e.changedTouches[0];
          const distance = t.clientX - x;
          if (Math.abs(t.clientY - y) > Math.abs(distance)) return;
          if (page === "Start" && distance < -80) go("Apps");
          if (page === "Apps" && distance > 80) back();
        }}
      >
        <MetroTransition
          viewKey={page + id}
          direction={direction}
          kind={
            page === "Start"
              ? "start"
              : page === "Apps"
                ? "apps"
                : page === "Thread"
                  ? "thread"
                  : "page"
          }
          className="h-full"
        >
          <div className={page === "Start" ? "home" : "app"}>{screen()}</div>
        </MetroTransition>
      </div>
      <nav
        inert={layer === "lock"}
        aria-label="Phone navigation"
        className="hardware"
      >
        <BackKey back={back} tasks={showTasks}>
          <ArrowLeft />
        </BackKey>
        <button
          aria-label="Start"
          onClick={() => {
            open("");
            window.dispatchEvent(new Event("metro-back", { cancelable: true }));
            go("Start");
            if (page === "Start") pane()?.scrollTo(0, 0);
          }}
        >
          <span />
        </button>
        <button
          aria-label="Search"
          onClick={() => {
            open("");
            go("Search");
          }}
        >
          <Search />
        </button>
      </nav>
      {toast && !layer && (
        <div className="absolute inset-x-0 top-0 z-20">
          <Toast
            title="Metro Phone"
            message={toast}
            onClick={() => notify("")}
          />
        </div>
      )}
      <SystemPanel
        layer={layer}
        open={open}
        pullRef={pullCenter}
        light={light}
        change={changeTheme}
        tasks={taskList}
        resume={resume}
        quit={quit}
        resetDemo={resetDemo}
        volume={volume}
        adjust={adjust}
        menu={menu}
        pin={togglePin}
        pinned={pinned}
        notices={Object.entries(counts)
          .filter(([n, count]) => count && !dismissed.includes(n))
          .map(([n, count]) => ({
            id: n,
            title: n,
            detail: count + " new",
            open: () => {
              open("");
              go(n as AppName);
            },
          }))}
        dismiss={(id) =>
          dismiss([...dismissed, ...(id ? [id] : Object.keys(counts))])
        }
      />
      {layer === "lock" && (
        <LockScreen
          autoFocus={focusUnlock}
          now={now}
          background={photos[lockPhoto] ?? photos[0]}
          onUnlock={() => open("")}
        >
          {next && (
            <span className="block mt-6 text-[5cqw]">
              {next.title}
              <br />
              {new Date(next.time).toLocaleDateString()} · {timeText(next.time)}
            </span>
          )}
          <span className="flex gap-6 mt-10">
            {Object.entries(counts).map(
              ([name, count]) =>
                count > 0 && (
                  <span
                    key={name}
                    className="flex items-center gap-2 [&>svg]:size-6"
                  >
                    {apps[name as AppName]}
                    {count}
                  </span>
                ),
            )}
          </span>
        </LockScreen>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<Phone />);
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  navigator.serviceWorker
    .register(import.meta.env.BASE_URL + "phone/sw.js")
    .catch(() => console.warn("Offline installation unavailable"));
}
