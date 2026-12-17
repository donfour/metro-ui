"use client";
import { useState } from "react";
import { Mail } from "lucide-react";
import { LiveTile } from "@/components/ui/live-tile";
export default function Example() {
  const [count, setCount] = useState(5);
  return (
    <LiveTile
      label="Mail"
      count={count}
      onClick={() => setCount(count ? 0 : 5)}
      className="max-w-36"
    >
      <Mail size={44} />
    </LiveTile>
  );
}
