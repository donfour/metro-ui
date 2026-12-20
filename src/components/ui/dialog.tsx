"use client";
import type { ComponentProps } from "react";
import {
  DialogBackdrop,
  DialogClose,
  DialogContent as Content,
  DialogTitle as Title,
  DialogDescription as Description,
} from "@ui-sdk/react/dialog";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";
export { Dialog, DialogTrigger, DialogClose } from "@ui-sdk/react/dialog";
export function DialogContent({
  className,
  children,
  ...props
}: ComponentProps<typeof Content>) {
  return (
    <>
      <DialogBackdrop className="fixed inset-0 z-50 bg-black/70" />
      <Content
        className={(state) =>
          cn(
            "fixed left-1/2 top-1/2 z-50 max-h-[90dvh] w-[min(92vw,28rem)] -translate-x-1/2 -translate-y-1/2 overflow-auto bg-neutral-200 p-6 text-black outline-none dark:bg-[#1f1f1f] dark:text-white",
            typeof className === "function" ? className(state) : className,
          )
        }
        {...props}
      >
        {(state) => (
          <>
            {typeof children === "function" ? children(state) : children}
            <DialogClose
              aria-label="Close"
              className="absolute right-3 top-3 grid size-9 place-items-center cursor-pointer hover:bg-current/10"
            >
              <X size={21} />
            </DialogClose>
          </>
        )}
      </Content>
    </>
  );
}
export function DialogTitle({
  className,
  ...props
}: ComponentProps<typeof Title>) {
  return (
    <Title
      className={(state) =>
        cn(
          "mb-3 pr-7 text-4xl font-light",
          typeof className === "function" ? className(state) : className,
        )
      }
      {...props}
    />
  );
}
export function DialogDescription({
  className,
  ...props
}: ComponentProps<typeof Description>) {
  return (
    <Description
      className={(state) =>
        cn(
          "mb-6",
          typeof className === "function" ? className(state) : className,
        )
      }
      {...props}
    />
  );
}
