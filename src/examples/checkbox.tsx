"use client";

import { Checkbox } from "@/components/ui/checkbox";
export default function Example() {
  return (
    <label className="flex gap-3 items-center">
      <Checkbox defaultChecked />
      Remember me
    </label>
  );
}
