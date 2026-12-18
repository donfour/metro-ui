"use client";
import type { ComponentProps } from "react";
import { Select as UI } from "@base-ui/react/select";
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
      className={(state) =>
        cn(
          "flex h-10 w-full items-center justify-between border-2 px-2 cursor-pointer data-[disabled]:opacity-40",
          typeof className === "function" ? className(state) : className,
        )
      }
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
}: ComponentProps<typeof UI.Popup>) {
  return (
    <UI.Portal>
      <UI.Positioner alignItemWithTrigger={false} className="z-[60]">
        <UI.Popup
          className={(state) =>
            cn(
              "w-[var(--anchor-width)] bg-white text-black border-2 dark:bg-neutral-900 dark:text-white",
              typeof className === "function" ? className(state) : className,
            )
          }
          {...props}
        >
          <UI.List className="max-h-[calc(var(--available-height)-4px)] overflow-y-auto">
            {children}
          </UI.List>
        </UI.Popup>
      </UI.Positioner>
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
      className={(state) =>
        cn(
          "flex justify-between cursor-pointer items-center p-2 outline-none data-[highlighted]:bg-current/15 data-[disabled]:opacity-40",
          typeof className === "function" ? className(state) : className,
        )
      }
      {...props}
    >
      <UI.ItemText>{children}</UI.ItemText>
      <UI.ItemIndicator>
        <Check size={18} />
      </UI.ItemIndicator>
    </UI.Item>
  );
}
