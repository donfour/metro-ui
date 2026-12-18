"use client";
import { useState } from "react";
import { TileFlip } from "@/components/ui/tile-flip";
export default function Example() {
  const [paused, stop] = useState(false);
  return (
    <button
      className="size-36 bg-[var(--metro-accent,#1ba1e2)] text-white"
      onClick={() => stop(!paused)}
    >
      <TileFlip paused={paused} frames={["calendar", "10 am · studio"]} />
    </button>
  );
}
