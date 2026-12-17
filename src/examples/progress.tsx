"use client";

import { Progress } from "@/components/ui/progress";
export default function Example() {
  return (
    <div className="w-full grid gap-3">
      <span>Syncing · 72%</span>
      <Progress value={72} aria-label="Syncing" />
    </div>
  );
}
