"use client";
import { useState } from "react";
import { SystemTray } from "@/components/ui/system-tray";
export default function Example() {
  const [shown, set] = useState(false);
  return (
    <div className="w-full [container-type:inline-size]">
      <SystemTray now={new Date()} onOpen={() => set(!shown)} />
      {shown && <p>No new notifications</p>}
    </div>
  );
}
