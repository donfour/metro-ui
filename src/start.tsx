import { useState, type ReactNode } from "react";
import {
  Camera,
  Settings,
  MapPin,
  CloudSun,
  Check,
  ArrowRight,
  ShoppingBag,
  Phone,
} from "lucide-react";
import { LiveTile } from "./components/ui/live-tile";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "./components/ui/dialog";
import { Button } from "./components/ui/button";
import { accents } from "./palette";

function Glyph({ children }: { children: ReactNode }) {
  return (
    <svg aria-hidden viewBox="0 0 64 64" fill="currentColor">
      {children}
    </svg>
  );
}
const message = (
  <Glyph>
    <path
      fillRule="evenodd"
      d="M3 6H61V48H40L23 61V48H3ZM21 16v8h4v-8zm18 0v8h4v-8zM16 30Q32 48 48 30H43Q32 41 21 30z"
    />
  </Glyph>
);
const mail = (
  <Glyph>
    <path d="M2 11H62L32 34ZM2 16L32 39L62 16V53H2Z" />
  </Glyph>
);
const people = (
  <Glyph>
    <circle cx="32" cy="17" r="10" />
    <circle cx="11" cy="24" r="7" />
    <circle cx="53" cy="24" r="7" />
    <path d="M16 56V43a16 13 0 0 1 32 0V56ZM1 50V40q1-9 16-7-5 4-5 12v5zm62 0V40q-1-9-16-7 5 4 5 12v5z" />
  </Glyph>
);
const headphones = (
  <Glyph>
    <path d="M4 34a28 28 0 0 1 56 0v13q0 8-10 8V32h5a23 23 0 0 0-46 0h5v23Q4 55 4 47ZM16 30h6v27h-6zM42 30h6v27h-6z" />
  </Glyph>
);
const colors: Record<string, string> = {
  Messaging: "#008cce",
  Mail: "#0065b3",
  People: "#e75617",
  Phone: "#159447",
  Calendar: "#6844b9",
  Music: "#cc006a",
  Weather: "#007ab8",
  Camera: "#7444b8",
  Maps: "#008d82",
  Store: "#298e19",
  Settings: "#555",
};
const photos = ["peaks", "lake", "waves"];
const small = [
  ["Camera", Camera],
  ["Maps", MapPin],
  ["Store", ShoppingBag],
  ["Settings", Settings],
] as const;
export function Start() {
  const [selected, pick] = useState("");
  const [palette, recolor] = useState(colors);
  const [photo, setPhoto] = useState(0);
  const [fahrenheit, convert] = useState(false);
  const today = new Date();
  function tile(
    name: string,
    children: ReactNode,
    size: "medium" | "wide" | "small" = "medium",
    showLabel = true,
  ) {
    return (
      <LiveTile
        size={size}
        label={showLabel ? name : undefined}
        aria-label={"Customize " + name + " tile"}
        style={{ backgroundColor: palette[name] }}
        key={name}
        onClick={() => pick(name)}
        className="start-tile"
      >
        {children}
      </LiveTile>
    );
  }
  return (
    <>
      <section className="start" aria-label="Live tiles">
        {tile(
          "Messaging",
          <div className="counted">
            {message}
            <span>3</span>
          </div>,
        )}
        {tile(
          "Mail",
          <div className="counted">
            {mail}
            <span>12</span>
          </div>,
        )}
        {tile(
          "Photos",
          <>
            <img
              className="absolute inset-0 size-full object-cover"
              src={"/" + photos[photo] + ".jpg"}
              alt=""
            />
            <span className="absolute inset-0 bg-linear-to-t from-black/50 to-40%" />
          </>,
          "wide",
        )}
        {tile(
          "Phone",
          <Phone className="single" strokeWidth={0} fill="currentColor" />,
        )}
        {tile("People", <span className="single">{people}</span>)}
        {tile(
          "Calendar",
          <div className="calendar">
            <div>
              <strong>Design review</strong>
              <p>10:00 – 11:00 AM</p>
            </div>
            <div>
              <b>{today.getDate()}</b>
              <p>{today.toLocaleDateString("en-US", { weekday: "long" })}</p>
            </div>
          </div>,
          "wide",
        )}
        {tile("Music", <span className="single">{headphones}</span>)}
        <div className="minis">
          {small.map(([name, Icon]) =>
            tile(name, <Icon strokeWidth={2.4} />, "small"),
          )}
        </div>
        {tile(
          "Weather",
          <div className="weather">
            <CloudSun strokeWidth={1.5} />
            <div>
              <b>{fahrenheit ? "72" : "22"}°</b>
              <span>Seattle</span>
            </div>
          </div>,
          "wide",
        )}
      </section>
      <Dialog
        open={!!selected}
        onOpenChange={(open) => {
          if (!open) pick("");
        }}
      >
        <DialogContent>
          <DialogTitle>{selected}</DialogTitle>
          <DialogDescription>
            {selected === "Photos"
              ? "Choose the image for this Live Tile."
              : "Choose a color for this Live Tile."}
          </DialogDescription>
          {selected === "Photos" ? (
            <div className="grid grid-cols-3 gap-2">
              {photos.map((name, i) => (
                <button
                  key={name}
                  aria-label={name}
                  aria-pressed={photo === i}
                  onClick={() => setPhoto(i)}
                  className="aria-pressed:outline-2 outline-offset-2"
                >
                  <img alt="" src={"/" + name + ".jpg"} />
                </button>
              ))}
            </div>
          ) : (
            <div className="palette">
              {Object.entries({ Original: colors[selected], ...accents }).map(
                ([name, color]) => (
                  <button
                    key={name}
                    title={name}
                    aria-label={name}
                    aria-pressed={palette[selected] === color}
                    style={{ backgroundColor: color }}
                    onClick={() => recolor({ ...palette, [selected]: color })}
                  >
                    {palette[selected] === color && <Check />}
                  </button>
                ),
              )}
            </div>
          )}
          {selected === "Weather" && (
            <Button className="mt-5" onClick={() => convert(!fahrenheit)}>
              show °{fahrenheit ? "C" : "F"}
            </Button>
          )}
          <div className="mt-6 flex justify-between items-center">
            <a className="link" href="#live-tile" onClick={() => pick("")}>
              Live Tile docs <ArrowRight size={17} />
            </a>
            <Button onClick={() => pick("")}>done</Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
