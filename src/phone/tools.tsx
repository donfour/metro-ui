import { useEffect, useRef, useState } from "react";
import { Panorama } from "../components/ui/panorama";
import { DateTimePicker } from "../components/ui/date-time-picker";
import { Pause, Play, SkipForward, SkipBack } from "lucide-react";
import { Button } from "../components/ui/button";
import { AppBar, AppBarButton } from "../components/ui/app-bar";
import { initialPhotos } from "./data";
export function Calculator() {
  const [entry, display] = useState("0");
  const [stored, save] = useState<number>();
  const [operation, op] = useState("");
  const [next, replace] = useState(false);
  function key(k: string) {
    if (k === "C" || entry === "Error") {
      display("0");
      save(undefined);
      op("");
      replace(false);
      return;
    }
    if (k === "⌫") {
      display(
        entry.length < 2 || (entry.length === 2 && entry[0] === "-")
          ? "0"
          : entry.slice(0, -1),
      );
      return;
    }
    if (k === "±") {
      display(String(-Number(entry)));
      return;
    }
    if ("0123456789.".includes(k)) {
      if (!next && (entry.length >= 11 || (k === "." && entry.includes("."))))
        return;
      display(next || entry === "0" ? (k === "." ? "0." : k) : entry + k);
      replace(false);
      return;
    }
    const n = Number(entry);
    const a = stored ?? n;
    const total = next
      ? a
      : operation === "+"
        ? a + n
        : operation === "−"
          ? a - n
          : operation === "×"
            ? a * n
            : operation === "÷"
              ? a / n
              : n;
    const val = Number(total.toPrecision(10));
    display(Number.isFinite(val) ? String(val) : "Error");
    save(k === "=" ? undefined : val);
    op(k === "=" ? "" : k);
    replace(true);
  }
  return (
    <>
      <h1>calculator</h1>
      <div className="calc-out">
        <small>{operation}</small>
        {entry}
      </div>
      <div className="keypad">
        {Array.from("C±⌫÷789×456−123+0.=").map((k) => (
          <button key={k} onClick={() => key(k)}>
            {k}
          </button>
        ))}
      </div>
    </>
  );
}
export function Clock({
  now,
  alarm,
  setAlarm,
}: {
  now: Date;
  alarm: string;
  setAlarm: (v: string) => void;
}) {
  const [elapsed, set] = useState(0);
  const [start, run] = useState<number | null>(null);
  const [current, tick] = useState(0);
  useEffect(() => {
    if (start === null) return;
    const t = setInterval(() => tick(Date.now() - start), 40);
    return () => clearInterval(t);
  }, [start]);
  const ms = current + elapsed;
  return (
    <>
      <h1>clock</h1>
      <div className="big">
        {now.toLocaleTimeString("en-US", { timeStyle: "short" })}
      </div>
      <p>{now.toLocaleDateString("en-US", { dateStyle: "full" })}</p>
      <h2>alarm</h2>
      <div className="flex gap-4">
        <DateTimePicker
          kind="time"
          value={alarm || "07:00"}
          onChange={setAlarm}
        />
        {alarm && <Button onClick={() => setAlarm("")}>off</Button>}
      </div>
      <p className="text-sm mt-3">
        {alarm ? "Reminder while Metro Phone is open" : "Off"}
      </p>
      <h2>stopwatch</h2>
      <div className="timer">
        {[
          Math.floor(ms / 60000),
          Math.floor(ms / 1000) % 60,
          Math.floor(ms / 10) % 100,
        ]
          .map((n) => String(n).padStart(2, "0"))
          .join(":")}
      </div>
      <div className="flex gap-4">
        <Button
          onClick={() => {
            if (start !== null) {
              set(ms);
              tick(0);
              run(null);
            } else run(Date.now());
          }}
        >
          {start !== null ? "stop" : "start"}
        </Button>
        <Button
          onClick={() => {
            set(0);
            tick(0);
            run(null);
          }}
        >
          reset
        </Button>
      </div>
    </>
  );
}
const songs = [
  ["Afterglow", [57, 64, 69, 71, 76, 71, 69, 64]],
  ["Pines", [48, 55, 60, 64, 67, 64, 60, 55]],
  ["Drift", [50, 62, 66, 69, 73, 69, 66, 62]],
] as const;
export function Music({
  onTrack,
  volume,
}: {
  onTrack: (v: string) => void;
  volume: number;
}) {
  const [file, setFile] = useState<File>();
  const player = useRef<HTMLAudioElement>(null);
  const path = useRef("");
  useEffect(
    () => () => {
      if (path.current) URL.revokeObjectURL(path.current);
    },
    [],
  );
  useEffect(() => {
    if (player.current) player.current.volume = volume / 30;
  }, [volume, file]);
  const [track, skip] = useState(0);
  const [playing, toggle] = useState(false);
  const audio = useRef<AudioContext | null>(null);
  function play() {
    if (file && player.current) {
      if (playing) player.current.pause();
      else void player.current.play().catch(() => toggle(false));
      return;
    }
    audio.current ??= new AudioContext();
    void audio.current.resume();
    toggle(!playing);
  }
  useEffect(
    () => () => {
      void audio.current?.close();
    },
    [],
  );
  useEffect(() => {
    const ctx = audio.current;
    if (!playing || !ctx || file) return;
    let index = 0;
    const bus = ctx.createGain();
    bus.connect(ctx.destination);
    bus.gain.value = volume / 30;
    const ring = () => {
      const note = songs[track][1][index++ % 8];
      const osc = ctx.createOscillator(),
        env = ctx.createGain(),
        t = ctx.currentTime;
      osc.frequency.value = 440 * 2 ** ((note - 69) / 12);
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(0.14, t + 0.03);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 1.3);
      osc.connect(env);
      env.connect(bus);
      osc.start();
      osc.stop(t + 1.4);
    };
    ring();
    const timer = setInterval(ring, 350 + track * 70);
    return () => {
      clearInterval(timer);
      bus.disconnect();
    };
  }, [track, playing, file, volume]);
  useEffect(() => {
    if (playing) onTrack(file?.name ?? songs[track][0]);
  }, [playing, file, track, onTrack]);
  function choose(n: number) {
    setFile(undefined);
    skip(n);
    if (playing && file) toggle(false);
  }
  const controls = (
    <>
      <img src={initialPhotos[track]} className="cover" alt="" />
      <div className="text-[7cqw] truncate mt-3">
        {file?.name ?? songs[track][0]}
      </div>
      <p>{file ? "on this device" : "Metro · Ambient loops"}</p>
      {file && (
        <audio
          ref={player}
          src={path.current}
          onPlay={() => toggle(true)}
          onPause={() => toggle(false)}
          onEnded={() => toggle(false)}
        />
      )}
      <AppBar
        className="mt-4 !bg-black/60"
        menu={
          <label className="cursor-pointer">
            open audio file
            <input
              type="file"
              accept="audio/*"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                toggle(false);
                if (path.current) URL.revokeObjectURL(path.current);
                path.current = URL.createObjectURL(f);
                setFile(f);
              }}
            />
          </label>
        }
      >
        <AppBarButton label="previous" onClick={() => choose((track + 2) % 3)}>
          <SkipBack />
        </AppBarButton>
        <AppBarButton label={playing ? "pause" : "play"} onClick={play}>
          {playing ? <Pause /> : <Play />}
        </AppBarButton>
        <AppBarButton label="next" onClick={() => choose((track + 1) % 3)}>
          <SkipForward />
        </AppBarButton>
      </AppBar>
    </>
  );
  return (
    <div className="-mx-[5cqw] -mt-[4cqw]">
      <Panorama
        title="music+videos"
        image={initialPhotos[track]}
        sections={[
          { name: "now playing", content: controls },
          {
            name: "collection",
            content: songs.map(([name], i) => (
              <button
                className="row"
                key={name}
                onClick={() => {
                  choose(i);
                  audio.current ??= new AudioContext();
                  void audio.current.resume();
                  toggle(true);
                }}
              >
                <img src={initialPhotos[i]} alt="" />
                {name}
              </button>
            )),
          },
        ]}
      />
    </div>
  );
}
