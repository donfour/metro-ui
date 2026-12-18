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

import { message, mail, people, headphones } from "./glyphs";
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
              src={import.meta.env.BASE_URL + photos[photo] + ".jpg"}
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
                  <img alt="" src={import.meta.env.BASE_URL + name + ".jpg"} />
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
