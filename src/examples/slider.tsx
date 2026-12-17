"use client";
import { useState } from "react";

import { Slider } from "@/components/ui/slider";
export default function Example() {
  const [value, setValue] = useState(65);
  return (
    <div className="w-full">
      <div className="flex justify-between">
        <span>Volume</span>
        <span>{value}%</span>
      </div>
      <Slider
        aria-label="Volume"
        value={[value]}
        onValueChange={([v]) => setValue(v)}
      />
    </div>
  );
}
