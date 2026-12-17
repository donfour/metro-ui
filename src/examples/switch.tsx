"use client";
import { useState } from "react";

import { Switch } from "@/components/ui/switch";
export default function Example() {
  const [on, setOn] = useState(true);
  return (
    <label className="flex items-center justify-between w-full gap-6">
      <span>
        Wi-Fi{" "}
        <span className="block opacity-65 text-sm">{on ? "On" : "Off"}</span>
      </span>
      <Switch checked={on} onCheckedChange={setOn} />
    </label>
  );
}
