"use client";
import { useState } from "react";
import { LiveTileGrid, type TileItem } from "@/components/ui/live-tile-grid";
export default function Example() {
  const [items, set] = useState<TileItem[]>([
    { id: "phone", size: "medium" },
    { id: "mail", size: "small" },
    { id: "photos", size: "small" },
    { id: "music", size: "small" },
    { id: "calendar", size: "small" },
  ]);
  return (
    <div className="p-3 w-full">
      <LiveTileGrid items={items} onChange={set}>
        {(t) => (
          <button className="bg-[var(--metro-accent,#1ba1e2)] text-white text-xs w-full h-full">
            {t.id}
          </button>
        )}
      </LiveTileGrid>
      <button
        className="mt-4 underline"
        onClick={() =>
          set((items) => [
            ...items,
            { id: "tile " + Date.now().toString().slice(-3), size: "small" },
          ])
        }
      >
        add tile
      </button>
    </div>
  );
}
