"use client";
import { Panorama } from "@/components/ui/panorama";
export default function Example() {
  return (
    <div className="w-full max-w-xs">
      <Panorama
        title="music+videos"
        image={import.meta.env.BASE_URL + "peaks.jpg"}
        sections={[
          { name: "collection", content: <div className="h-24">albums</div> },
          { name: "history", content: "Afterglow" },
          { name: "new", content: "Pines" },
        ]}
      />
    </div>
  );
}
