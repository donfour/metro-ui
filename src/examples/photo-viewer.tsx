"use client";
import { useState } from "react";
import { PhotoViewer } from "@/components/ui/photo-viewer";
export default function Example() {
  const [i, set] = useState(0);
  return (
    <PhotoViewer
      key={i}
      src={import.meta.env.BASE_URL + ["peaks.jpg", "lake.jpg", "waves.jpg"][i]}
      alt="Landscape"
      onStep={(d) => set((i + d + 3) % 3)}
    />
  );
}
