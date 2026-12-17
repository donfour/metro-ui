"use client";

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
export default function Example() {
  return (
    <RadioGroup defaultValue="silent" aria-label="Alerts">
      {["silent", "vibrate"].map((mode) => (
        <label key={mode} className="flex gap-3 items-center">
          <RadioGroupItem value={mode} />
          {mode}
        </label>
      ))}
    </RadioGroup>
  );
}
