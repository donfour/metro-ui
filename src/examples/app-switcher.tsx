"use client";
import { useState } from "react";
import { AppSwitcher } from "@/components/ui/app-switcher";
export default function Example() {
  const [names, set] = useState(["Start", "Music", "Calendar"]);
  return (
    <div className="w-full h-64 [container-type:inline-size]">
      <AppSwitcher
        apps={names.map((name) => ({
          name,
          preview: <div className="p-3">{name}</div>,
        }))}
        resume={(name) => set([name, ...names.filter((n) => n !== name)])}
        close={(name) => set(names.filter((n) => n !== name))}
      />
    </div>
  );
}
