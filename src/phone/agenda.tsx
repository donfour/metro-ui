import { useState, useRef } from "react";
import { DateTimePicker } from "../components/ui/date-time-picker";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { type Appointment, localDate, timeText } from "./model";
export function Agenda({
  events,
  save,
  notify,
}: {
  events: Appointment[];
  save: (events: Appointment[]) => void;
  notify: (s: string) => void;
}) {
  const target = new Date(Date.now() + 3600000);
  const [day, setDay] = useState(localDate(target)),
    [time, at] = useState(target.toTimeString().slice(0, 5)),
    [title, type] = useState("");
  const file = useRef<HTMLInputElement>(null);
  async function read(f: File) {
    try {
      const rows: Appointment[] = [];
      for (const block of (await f.text())
        .replace(/\r?\n[ \t]/g, "")
        .split("BEGIN:VEVENT")
        .slice(1)) {
        const match = block.match(
          /DTSTART(?:;[^:\r\n]*)?:(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(?:\d\d)?(Z)?)?/,
        );
        const title = block.match(/SUMMARY(?:;[^:\r\n]*)?:(.+)/)?.[1].trim();
        if (!match || !title) continue;
        const [, y, m, d, h = "00", min = "00", zone = ""] = match;
        const t = new Date(y + "-" + m + "-" + d + "T" + h + ":" + min + zone);
        if (Number.isFinite(+t))
          rows.push({
            title,
            time: localDate(t) + "T" + t.toTimeString().slice(0, 5),
          });
      }
      if (rows.length) save([...events, ...rows]);
      notify(
        rows.length
          ? rows.length + " appointments added"
          : "No supported appointments",
      );
    } catch {
      notify("Could not open calendar");
    }
  }
  return (
    <>
      <div data-metro-item className="kicker">
        Calendar
      </div>
      <h1 data-metro-item>agenda</h1>
      <p data-metro-item>
        {new Date(day + "T12:00").toLocaleDateString("en-US", {
          dateStyle: "full",
        })}
      </p>
      <form
        data-metro-item
        className="grid gap-4 mt-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (!title.trim()) return;
          save([...events, { title: title.trim(), time: day + "T" + time }]);
          type("");
          notify("Appointment added");
        }}
      >
        <Input
          placeholder="new event"
          aria-label="Event"
          required
          value={title}
          onChange={(e) => type(e.target.value)}
        />
        <div className="grid grid-cols-2 gap-3">
          <DateTimePicker kind="date" value={day} onChange={setDay} />
          <DateTimePicker kind="time" value={time} onChange={at} />
        </div>
        <div className="flex gap-3">
          <Button type="submit">add</Button>
          <Button onClick={() => file.current?.click()}>import .ics</Button>
        </div>
        <input
          ref={file}
          type="file"
          hidden
          accept=".ics,text/calendar"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) read(f);
            e.target.value = "";
          }}
        />
      </form>
      {events.map((ev, i) => (
        <div data-metro-item className="event" key={ev.time + i}>
          <small>
            {new Date(ev.time).toLocaleDateString()} · {timeText(ev.time)}
          </small>
          <div>{ev.title}</div>
          <button
            className="text-sm underline"
            aria-label={"Delete " + ev.title}
            onClick={() => save(events.filter((e) => e !== ev))}
          >
            delete
          </button>
        </div>
      ))}
    </>
  );
}
