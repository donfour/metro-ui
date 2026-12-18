import { useState, useEffect } from "react";
import type { TileItem, TileSize } from "../components/ui/live-tile-grid";
import { apps, type AppName } from "./data";
export function useSaved<T>(key: string, initial: T) {
  const [value, set] = useState<T>(() => {
    try {
      return (
        JSON.parse(localStorage.getItem("phone." + key) ?? "null") ?? initial
      );
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem("phone." + key, JSON.stringify(value));
    } catch {
      console.warn("Device storage is unavailable");
    }
  }, [value, key]);
  return [value, set] as const;
}
export type Board = {
  tiles: TileItem[];
  groups: Record<string, { title: string; tiles: TileItem[] }>;
};
export function makeTile(name: AppName): TileItem {
  const sizes: TileSize[] = ["small", "medium"];
  if (!["Settings", "Camera", "Calculator"].includes(name)) sizes.push("wide");
  const size =
    name === "Photos"
      ? "wide"
      : ["Messaging", "People", "Phone", "Weather"].includes(name)
        ? "medium"
        : "small";
  return { id: name, size, sizes };
}
export const startBoard: Board = {
  tiles: (
    [
      "Phone",
      "Messaging",
      "People",
      "Mail",
      "Calendar",
      "Camera",
      "Music",
      "Photos",
      "Weather",
      "Notes",
      "Calculator",
      "Clock",
      "Settings",
    ] as AppName[]
  ).map(makeTile),
  groups: {},
};
export type Forecast = {
  city: string;
  temp: number;
  summary:
    | "Clear"
    | "Partly cloudy"
    | "Cloudy"
    | "Fog"
    | "Rain"
    | "Showers"
    | "Snow"
    | "Thunderstorms";
  isDay?: boolean;
  days: { date: string; temp: number }[];
  updated?: number;
  coords?: number[];
};
export const sample: Forecast = {
  city: "Seattle",
  temp: 22,
  summary: "Partly cloudy",
  days: [21, 23, 19, 22].map((temp, i) => ({
    date: new Date(Date.now() + (i + 1) * 86400000).toLocaleDateString(
      "en-US",
      { weekday: "long" },
    ),
    temp,
  })),
};
export type Appointment = { title: string; time: string };
export const localDate = (d: Date) =>
  new Date(+d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
export const timeText = (time: string) =>
  new Date(time).toLocaleTimeString("en-US", { timeStyle: "short" });
export const appNames = Object.keys(apps) as AppName[];
