"use client";
import { useState } from "react";
import { ContextMenu } from "@/components/ui/context-menu";
export default function Example() {
  const [show, set] = useState(false);
  return show ? (
    <ContextMenu
      items={[{ label: "pin to Start", choose: () => set(false) }]}
      onClose={() => set(false)}
    />
  ) : (
    <button onClick={() => set(true)}>show menu</button>
  );
}
