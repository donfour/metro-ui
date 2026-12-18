"use client";
import { useState } from "react";
import { JumpList } from "@/components/ui/jump-list";
export default function Example() {
  const [letter, set] = useState("");
  return (
    <div className="w-40 [container-type:inline-size]">
      {letter ? (
        <button onClick={() => set("")}>back from {letter}</button>
      ) : (
        <JumpList letters={["c", "m", "n", "p", "s", "w"]} onJump={set} />
      )}
    </div>
  );
}
