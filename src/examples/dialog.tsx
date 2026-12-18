"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogTrigger,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
export default function Example() {
  const [volume, setVolume] = useState(85);
  return (
    <Dialog>
      <DialogTrigger render={<Button />}>open dialog</DialogTrigger>
      <DialogContent>
        <DialogTitle>reset settings?</DialogTitle>
        <DialogDescription>
          Restore the default volume for this example?
        </DialogDescription>
        <div className="flex gap-3">
          <DialogClose render={<Button />} onClick={() => setVolume(50)}>
            reset
          </DialogClose>
          <DialogClose render={<Button />}>cancel</DialogClose>
        </div>
      </DialogContent>
      <span className="ml-3">{volume}%</span>
    </Dialog>
  );
}
