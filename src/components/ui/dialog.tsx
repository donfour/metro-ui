"use client";
import type { ComponentProps } from "react";
import * as UI from "@radix-ui/react-dialog";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";
export const Dialog = UI.Root;
export const DialogTrigger = UI.Trigger;
export const DialogClose = UI.Close;
export function DialogContent({
  className,
  children,
  ...props
}: ComponentProps<typeof UI.Content>) {
  return (
    <UI.Portal>
      <UI.Overlay className="fixed inset-0 z-50 bg-black/70" />
      <UI.Content
        className={cn(
          "fixed left-1/2 top-1/2 z-50 max-h-[90dvh] w-[min(92vw,28rem)] -translate-x-1/2 -translate-y-1/2 overflow-auto bg-neutral-200 p-6 text-black outline-none dark:bg-[#1f1f1f] dark:text-white",
          className,
        )}
        {...props}
      >
        {children}
        <UI.Close
          aria-label="Close"
          className="absolute right-3 top-3 grid size-9 place-items-center cursor-pointer hover:bg-current/10"
        >
          <X size={21} />
        </UI.Close>
      </UI.Content>
    </UI.Portal>
  );
}
export function DialogTitle({
  className,
  ...props
}: ComponentProps<typeof UI.Title>) {
  return (
    <UI.Title
      className={cn("mb-3 pr-7 text-4xl font-light", className)}
      {...props}
    />
  );
}
export function DialogDescription({
  className,
  ...props
}: ComponentProps<typeof UI.Description>) {
  return <UI.Description className={cn("mb-6", className)} {...props} />;
}
