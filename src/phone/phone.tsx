import { useState, useEffect, useRef, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowLeft,
  Search,
  Wifi,
  BatteryFull,
  Signal,
  Camera,
  Check,
  Send,
  CloudSun,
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
  colors,
  mailItems,
  initialPhotos,
  units,
  readRoute,
  go,
  friends,
  type AppName,
} from "./data";
import { Home } from "./home";
import { Clock, Music, Calculator } from "./tools";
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
function Phone() {
  const [{ page, id }, route] = useState(readRoute);
  const [now, tick] = useState(new Date());
  const [accent, select] = useState(
    localStorage.getItem("phone.theme") || "Cyan",
  );
  const [fahrenheit, convert] = useState(
    localStorage.getItem("phone.units") === "F",
  );
  const [seen, mark] = useState<string[]>([]);
  const [photos, setPhotos] = useState(initialPhotos);
  const [cover, pin] = useState(0);
  const [query, find] = useState("");
  const [notes, write] = useState(localStorage.getItem("phone.notes") || "");
  const [replies, reply] = useState<Record<number, string[]>>({});
  const [draft, type] = useState("");
  const [stars, star] = useState<number[]>([1, 3]);
  const [added, add] = useState<string[]>([]);
  const [event, edit] = useState("");
  const scroll = useRef<HTMLDivElement>(null);
  const touch = useRef<[number, number] | null>(null);
  const [direction, setDirection] = useState<"forward" | "back">("forward");
  const pane = () =>
    scroll.current?.querySelector<HTMLElement>("[data-metro-pane]:last-child");

  const depth = useRef(0);
  function back() {
    if (page === "Start") return;
    if (depth.current > 0 && history.length > 1) history.back();
    else go("Start");
  }
  useEffect(() => {
    const change = () => {
      const r = readRoute();
      const previousDepth = depth.current;
      const isHistoryMove = history.state?.depth !== undefined;
      if (!isHistoryMove) {
        depth.current = r.page === "Start" ? 0 : depth.current + 1;
        history.replaceState({ depth: depth.current }, "");
      } else depth.current = history.state.depth;
      setDirection(
        isHistoryMove && depth.current < previousDepth ? "back" : "forward",
      );
      route(r);
      type("");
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
    if (page === "Thread" && current) current.scrollTop = current.scrollHeight;
  }, [replies, page]);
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
  const all = [0, 1, 2, 3, 4, 5];
  function screen() {
    switch (page) {
      case "Start":
        return (
          <Home
            photo={photos[cover]}
            now={now}
            counts={counts}
            fahrenheit={fahrenheit}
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
            {(Object.keys(apps) as AppName[])
              .sort()
              .filter((name) =>
                name.toLowerCase().includes(query.toLowerCase()),
              )
              .map((name) => (
                <button
                  data-metro-item
                  className="row"
                  onClick={() => go(name)}
                  key={name}
                >
                  <i style={{ backgroundColor: colors[name] }}>{apps[name]}</i>
                  {name}
                </button>
              ))}
            {!Object.keys(apps).some((n) =>
              n.toLowerCase().includes(query.toLowerCase()),
            ) && <p data-metro-item>No matching apps</p>}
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
                history: list("Phone", all),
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
                threads: list("Messaging", all),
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
                all: list("People", [1, 3, 0, 5, 4, 2]),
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
            <img
              data-metro-item
              className="viewer"
              src={photos[image]}
              alt="Selected photo"
            />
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
          </>
        );
      case "Camera":
        return (
          <>
            <h1 data-metro-item>camera</h1>
            <Camera data-metro-item size={95} className="my-12" />
            <p data-metro-item>
              Choose or take a picture to add it to this session's Photos tile.
              It stays on your device.
            </p>
            <label
              data-metro-item
              className="inline-block cursor-pointer border-2 px-4 py-2 mt-6 focus-within:outline"
            >
              <input
                className="sr-only"
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file?.type.startsWith("image/")) {
                    setPhotos([...photos, URL.createObjectURL(file)]);
                    pin(photos.length);
                    go("Photos");
                  }
                }}
              />
              add photo
            </label>
          </>
        );
      case "Calendar":
        return (
          <>
            <div data-metro-item className="kicker">
              Calendar
            </div>
            <h1 data-metro-item>agenda</h1>
            <p data-metro-item>
              {now.toLocaleDateString("en-US", { dateStyle: "full" })}
            </p>
            {[
              "10:00 AM · Design review",
              "7:00 PM · Dinner with Maya",
              ...added,
            ].map((s, i) => (
              <div data-metro-item className="event" key={i}>
                {s}
              </div>
            ))}
            <form
              data-metro-item
              className="compose"
              onSubmit={(e) => {
                e.preventDefault();
                if (event.trim()) {
                  add([...added, event.trim()]);
                  edit("");
                }
              }}
            >
              <Input
                aria-label="Event"
                placeholder="new event"
                value={event}
                onChange={(e) => edit(e.target.value)}
              />
              <Button type="submit" data-metro-item>
                add
              </Button>
            </form>
          </>
        );
      case "Weather":
        return (
          <>
            <div data-metro-item className="kicker">
              Weather · sample forecast
            </div>
            <h1 data-metro-item>Seattle</h1>
            <div data-metro-item className="big flex gap-6 items-center">
              <CloudSun size={84} />
              {units(fahrenheit)}
            </div>
            <span className="block" data-metro-item>
              Partly cloudy
            </span>
            <h2 data-metro-item>forecast</h2>
            {[21, 23, 19, 22].map((temp, i) => (
              <div data-metro-item className="row justify-between" key={i}>
                {new Date(
                  now.getFullYear(),
                  now.getMonth(),
                  now.getDate() + 1 + i,
                ).toLocaleDateString("en-US", { weekday: "long" })}
                <span>{units(fahrenheit, temp)}</span>
              </div>
            ))}
            <Button
              data-metro-item
              className="mt-5"
              onClick={() => convert(!fahrenheit)}
            >
              use °{fahrenheit ? "C" : "F"}
            </Button>
          </>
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
            <Button data-metro-item onClick={() => go("Start")}>
              show Start
            </Button>
          </>
        );
      case "Music":
        return <Music />;
      case "Clock":
        return <Clock now={now} />;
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
      className="device"
      style={{ "--metro-accent": accents[accent] } as React.CSSProperties}
    >
      <button
        className="tray"
        aria-label="Notifications"
        onClick={() => go("Notifications")}
      >
        <Signal />
        <Wifi />
        <BatteryFull />
        <time>
          {now.toLocaleTimeString("en-GB", {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </time>
      </button>
      <div
        className="screen"
        ref={scroll}
        onTouchStart={(e) => {
          const t = e.touches[0];
          touch.current =
            e.touches.length === 1 ? [t.clientX, t.clientY] : null;
        }}
        onTouchEnd={(e) => {
          if (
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
      <nav aria-label="Phone navigation" className="hardware">
        <button onClick={back} aria-label="Back">
          <ArrowLeft />
        </button>
        <button
          aria-label="Start"
          onClick={() => {
            go("Start");
            if (page === "Start") pane()?.scrollTo(0, 0);
          }}
        >
          <span />
        </button>
        <button aria-label="Search" onClick={() => go("Search")}>
          <Search />
        </button>
      </nav>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<Phone />);
