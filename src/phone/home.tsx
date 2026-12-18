import { ArrowRight, CloudSun } from "lucide-react";
import { type ReactNode } from "react";
import { LiveTile } from "../components/ui/live-tile";
import { apps, colors, friends, units, go, type AppName } from "./data";

export function Home({
  photo,
  now,
  counts,
  fahrenheit,
}: {
  photo: string;
  now: Date;
  counts: Partial<Record<AppName, number>>;
  fahrenheit: boolean;
}) {
  function tile(
    name: AppName,
    size: "small" | "medium" | "wide" = "small",
    content?: ReactNode,
  ) {
    const count = counts[name] || 0;
    return (
      <LiveTile
        key={name}
        aria-label={name}
        onClick={() => go(name)}
        size={size}
        style={{ backgroundColor: colors[name] }}
        className={"wp-tile " + size + " " + name}
      >
        {content ?? (
          <div className="symbol">
            {apps[name]}
            {count > 0 && <b>{count}</b>}
          </div>
        )}
        {size !== "small" && <span className="caption">{name}</span>}
      </LiveTile>
    );
  }
  return (
    <div className="wp-start">
      <div className="tiles">
        {tile("Phone", "medium")}
        {tile("Messaging", "medium")}
        {tile(
          "People",
          "medium",
          <span className="mosaic">
            {[1, -1, 4, 2, 3, 0, -2, 5, -3].map((i) =>
              i >= 0 ? (
                <img key={i} alt="" src={friends[i].portrait} />
              ) : (
                <span key={i}>{i === -1 && apps.People}</span>
              ),
            )}
          </span>,
        )}
        <div className="mini-grid">
          {tile("Mail")}
          {tile(
            "Calendar",
            "small",
            <div className="day">
              {now.getDate()}
              <span>
                {now.toLocaleDateString("en-US", { weekday: "short" })}
              </span>
            </div>,
          )}
          {tile("Camera")}
          {tile("Music")}
        </div>
        {tile("Photos", "wide", <img alt="" key={photo} src={photo} />)}
        {tile(
          "Weather",
          "medium",
          <div className="conditions">
            <span>Seattle</span>
            <div>
              <CloudSun />
              {units(fahrenheit)}
            </div>
          </div>,
        )}
        <div className="mini-grid">
          {tile("Notes")}
          {tile("Calculator")}
          {tile("Clock")}
          {tile("Settings")}
        </div>
      </div>
      <button data-metro-item className="all-apps" onClick={() => go("Apps")}>
        all apps <ArrowRight />
      </button>
    </div>
  );
}
