"use client";
import { useState } from "react";
import { MetroTransition } from "@/components/ui/metro-transition";

export default function Example() {
  const [app, open] = useState("");
  const [slow, slowDown] = useState(false);
  return (
    <div className="w-full">
      <MetroTransition
        viewKey={app || "Start"}
        kind={app ? "page" : "start"}
        direction={app ? "forward" : "back"}
        speed={slow ? 0.35 : 1}
        className="h-52 bg-black text-white"
      >
        {app ? (
          <div className="px-4 py-2">
            <div data-metro-item className="text-xs font-bold uppercase">
              {app}
            </div>
            <div data-metro-item className="text-[42px] font-light">
              recent
            </div>
            <div data-metro-item className="text-xl">
              Maya Chen
            </div>
            <div data-metro-item className="text-xl">
              Alex Lee
            </div>
            <button
              data-metro-item
              className="mt-3 border-2 px-5 py-1"
              onClick={() => open("")}
            >
              back
            </button>
          </div>
        ) : (
          <div className="grid h-52 grid-cols-2 gap-1 p-2">
            {["Phone", "Messaging", "People", "Mail"].map((name, i) => (
              <button
                key={name}
                data-metro-item
                className="flex items-end p-2"
                style={{
                  background: ["#0079aa", "#0063b1", "#ca4800", "#8246af"][i],
                }}
                onClick={() => open(name)}
              >
                {name}
              </button>
            ))}
          </div>
        )}
      </MetroTransition>
      <label className="mt-3 flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={slow}
          onChange={(e) => slowDown(e.target.checked)}
        />
        Slow motion
      </label>
    </div>
  );
}
