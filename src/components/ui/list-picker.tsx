"use client";
import type { ComponentProps } from "react";
import * as UI from "@radix-ui/react-select";
import { cn } from "@/lib/utils";
import { ChevronDown, Check } from "lucide-react";
export const ListPicker = UI.Root;
export const ListPickerValue = UI.Value;
export function ListPickerTrigger({
  children,
  className,
  ...props
}: ComponentProps<typeof UI.Trigger>) {
  return (
    <UI.Trigger
      className={cn(
        "flex h-10 w-full items-center justify-between border-2 px-2 cursor-pointer disabled:opacity-40",
        className,
      )}
      {...props}
    >
      {children}
      <UI.Icon>
        <ChevronDown size={18} />
      </UI.Icon>
    </UI.Trigger>
  );
}
export function ListPickerContent({
  children,
  className,
  ...props
}: ComponentProps<typeof UI.Content>) {
  return (
    <UI.Portal>
      <UI.Content
        position="popper"
        className={cn(
          "z-[60] w-[var(--radix-select-trigger-width)] max-h-[var(--radix-select-content-available-height)] overflow-auto bg-white text-black border-2 dark:bg-neutral-900 dark:text-white",
          className,
        )}
        {...props}
      >
        <UI.Viewport>{children}</UI.Viewport>
      </UI.Content>
    </UI.Portal>
  );
}
export function ListPickerItem({
  children,
  className,
  ...props
}: ComponentProps<typeof UI.Item>) {
  return (
    <UI.Item
      className={cn(
        "flex justify-between cursor-pointer items-center p-2 outline-none data-[highlighted]:bg-current/15 data-[disabled]:opacity-40",
        className,
      )}
      {...props}
    >
      <UI.ItemText>{children}</UI.ItemText>
      <UI.ItemIndicator>
        <Check size={18} />
      </UI.ItemIndicator>
    </UI.Item>
  );
}
