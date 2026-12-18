"use client";
import { useState } from "react";
import { ActionCenter } from "@/components/ui/action-center";
export default function Example() {
  const [seen, set] = useState(false);
  return (
    <div className="w-full h-60 [container-type:inline-size]">
      {seen ? (
        <button onClick={() => set(false)}>show notification</button>
      ) : (
        <ActionCenter
          notices={[
            {
              id: "mail",
              title: "Mail",
              detail: "1 new message",
              open: () => set(true),
            },
          ]}
          dismiss={() => set(true)}
          onSettings={() => set(true)}
          onClose={() => set(true)}
        />
      )}
    </div>
  );
}
