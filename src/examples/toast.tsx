"use client";
import { useState } from "react";
import { Toast } from "@/components/ui/toast";
export default function Example() {
  const [seen, set] = useState(false);
  return seen ? (
    <button onClick={() => set(false)}>show toast</button>
  ) : (
    <Toast
      title="Messaging"
      message="Meet you at the lake?"
      onClick={() => set(true)}
    />
  );
}
