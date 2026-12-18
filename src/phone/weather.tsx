import { useRef, useEffect, useState } from "react";
import {
  CloudSun,
  CloudRain,
  CloudSnow,
  CloudFog,
  CloudLightning,
  Cloud,
  Sun,
  Moon,
  CloudMoon,
} from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { ProgressRing } from "../components/ui/progress-ring";
import { sample, type Forecast } from "./model";
import { units } from "./data";
const conditions = {
  Clear: { Icon: Sun, photo: "clear" },
  "Partly cloudy": { Icon: CloudSun, photo: "partly-cloudy" },
  Cloudy: { Icon: Cloud, photo: "cloudy" },
  Fog: { Icon: CloudFog, photo: "fog" },
  Rain: { Icon: CloudRain, photo: "rain" },
  Showers: { Icon: CloudRain, photo: "rain" },
  Snow: { Icon: CloudSnow, photo: "snow" },
  Thunderstorms: { Icon: CloudLightning, photo: "storm" },
} satisfies Record<Forecast["summary"], { Icon: typeof Sun; photo: string }>;

export function weatherAppearance({ summary, isDay }: Forecast) {
  if (isDay === false && (summary === "Clear" || summary === "Partly cloudy"))
    return { Icon: summary === "Clear" ? Moon : CloudMoon, photo: "night" };
  return conditions[summary] ?? conditions["Partly cloudy"];
}

async function request(url: string) {
  const response = await fetch(url, { signal: AbortSignal.timeout(12000) });
  if (!response.ok) throw Error("Weather service unavailable.");
  return response.json();
}
export async function forecast(
  city: string,
  coords: number[],
): Promise<Forecast> {
  const data = await request(
    "https://api.open-meteo.com/v1/forecast?latitude=" +
      coords[0] +
      "&longitude=" +
      coords[1] +
      "&current=temperature_2m,weather_code,is_day&daily=temperature_2m_max&timezone=auto&forecast_days=5",
  );
  const code = data.current.weather_code;
  const summary =
    code === 0
      ? "Clear"
      : code <= 2
        ? "Partly cloudy"
        : code === 3
          ? "Cloudy"
          : code <= 48
            ? "Fog"
            : code < 70
              ? "Rain"
              : code < 80 || code === 85 || code === 86
                ? "Snow"
                : code < 90
                  ? "Showers"
                  : "Thunderstorms";
  return {
    city,
    coords,
    updated: Date.now(),
    temp: data.current.temperature_2m,
    isDay: data.current.is_day !== 0,
    summary,
    days: data.daily.time.slice(1).map((s: string, i: number) => ({
      date: new Date(s + "T12:00").toLocaleDateString("en-US", {
        weekday: "long",
      }),
      temp: data.daily.temperature_2m_max[i + 1],
    })),
  };
}
export function Weather({
  data,
  update,
  f,
  convert,
}: {
  data: Forecast;
  update: (d: Forecast) => void;
  f: boolean;
  convert: (v: boolean) => void;
}) {
  const { Icon } = weatherAppearance(data);
  const [query, set] = useState(""),
    [loading, busy] = useState(false),
    [problem, fail] = useState("");
  const active = useRef(true);
  useEffect(
    () => () => {
      active.current = false;
    },
    [],
  );
  async function refresh(kind: string) {
    busy(true);
    fail("");
    try {
      let city = data.city,
        coords = data.coords;
      if (kind === "search") {
        const place = (
          await request(
            "https://geocoding-api.open-meteo.com/v1/search?count=1&name=" +
              encodeURIComponent(query.trim()),
          )
        ).results?.[0];
        if (!place) {
          fail("No matching city.");
          return;
        }
        city = place.name;
        coords = [place.latitude, place.longitude];
      } else if (kind === "location") {
        const p = await new Promise<GeolocationPosition>((resolve, reject) =>
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            timeout: 10000,
          }),
        );
        coords = [p.coords.latitude, p.coords.longitude].map((n) =>
          Number(n.toFixed(2)),
        );
        city = "My location";
      }
      const result = await forecast(city, coords ?? [47.61, -122.33]);
      if (active.current) update(result);
    } catch {
      fail(
        kind === "location"
          ? "Location unavailable. Enter a city instead."
          : "Unable to update. Showing the last available forecast.",
      );
    } finally {
      busy(false);
    }
  }
  return (
    <>
      <div data-metro-item className="kicker">
        Weather ·{" "}
        {data.updated
          ? new Date(data.updated).toLocaleString()
          : "sample forecast"}
      </div>
      <h1 data-metro-item>{data.city}</h1>
      <div data-metro-item className="big flex gap-4 items-center">
        <Icon size={75} />
        {units(f, data.temp)}
      </div>
      <span data-metro-item className="block">
        {data.summary}
      </span>
      <h2 data-metro-item>forecast</h2>
      {data.days.map((day) => (
        <div data-metro-item className="row justify-between" key={day.date}>
          {day.date}
          <span>{units(f, day.temp)}</span>
        </div>
      ))}
      <div data-metro-item className="flex gap-2 mt-6">
        <Button onClick={() => convert(!f)}>use °{f ? "C" : "F"}</Button>
        <Button disabled={loading} onClick={() => refresh("refresh")}>
          refresh
        </Button>
      </div>
      <form
        data-metro-item
        className="compose"
        onSubmit={(e) => {
          e.preventDefault();
          refresh("search");
        }}
      >
        <Input
          required
          placeholder="city"
          aria-label="City"
          value={query}
          onChange={(e) => set(e.target.value)}
        />
        <Button type="submit" disabled={loading}>
          find
        </Button>
      </form>
      <Button
        data-metro-item
        className="mt-4"
        disabled={loading}
        onClick={() => refresh("location")}
      >
        use my location
      </Button>
      {data.updated && (
        <Button className="mt-3" onClick={() => update(sample)}>
          forget location
        </Button>
      )}
      {loading && <ProgressRing />}
      <p role="status">{problem}</p>
      <p className="mt-5 text-sm">
        Forecasts by{" "}
        <a
          className="underline"
          href="https://open-meteo.com/"
          target="_blank"
          rel="noreferrer"
        >
          Open-Meteo
        </a>
        . Your chosen city or approximate location is sent to the weather
        service.
      </p>
    </>
  );
}
