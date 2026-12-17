"use client";
import { useState } from "react";

import { Button } from "@/components/ui/button";
export default function Example() {
  const [saved, setSaved] = useState(false);
  return (
    <div className="flex flex-wrap gap-3">
      <Button variant="accent" onClick={() => setSaved(true)}>
        {saved ? "saved" : "save"}
      </Button>
      <Button onClick={() => setSaved(false)}>cancel</Button>
    </div>
  );
}
