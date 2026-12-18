"use client";
import { useState } from "react";
import { LockScreen } from "@/components/ui/lock-screen";
export default function Example() {
  const [open, set] = useState(false);
  return (
    <div className="w-40 h-72 relative overflow-hidden [container-type:inline-size]">
      {open ? (
        <button onClick={() => set(false)}>lock</button>
      ) : (
        <LockScreen
          background={import.meta.env.BASE_URL + "lake.jpg"}
          now={new Date()}
          onUnlock={() => set(true)}
        />
      )}
    </div>
  );
}
