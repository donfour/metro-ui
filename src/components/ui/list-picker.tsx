"use client";
import type { ComponentProps } from "react";
import {
  Select as SDKSelect,
  SelectItem,
  SelectItemText,
  SelectItemIndicator,
  SelectContent,
  SelectTrigger,
  SelectValue,
} from "@ui-sdk/react/select";
import { cn } from "@/lib/utils";
import { ChevronDown, Check } from "lucide-react";
export const ListPicker = SDKSelect;
export const ListPickerValue = SelectValue;
export function ListPickerTrigger({
  children,
  className,
  ...props
}: ComponentProps<typeof SelectTrigger>) {
  return (
    <SelectTrigger
      className={(state) =>
        cn(
          "flex h-10 w-full items-center justify-between border-2 px-2 cursor-pointer data-[disabled]:opacity-40",
          typeof className === "function" ? className(state) : className,
        )
      }
      {...props}
    >
      {(state) => (
        <>
          {typeof children === "function" ? children(state) : children}
          <ChevronDown size={18} />
        </>
      )}
    </SelectTrigger>
  );
}
export function ListPickerContent({
  children,
  className,
  ...props
}: ComponentProps<typeof SelectContent>) {
  return (
    <SelectContent
      sideOffset={0}
      className={(state) =>
        cn(
          "z-[60] max-h-[calc(var(--available-height)-4px)] overflow-y-auto w-[var(--anchor-width)] bg-white text-black border-2 dark:bg-neutral-900 dark:text-white",
          typeof className === "function" ? className(state) : className,
        )
      }
      {...props}
    >
      {children}
    </SelectContent>
  );
}
export function ListPickerItem({
  children,
  className,
  ...props
}: ComponentProps<typeof SelectItem>) {
  return (
    <SelectItem
      className={(state) =>
        cn(
          "flex justify-between cursor-pointer items-center p-2 outline-none data-[highlighted]:bg-current/15 data-[disabled]:opacity-40",
          typeof className === "function" ? className(state) : className,
        )
      }
      {...props}
    >
      {(state) => (
        <>
          <SelectItemText>
            {typeof children === "function" ? children(state) : children}
          </SelectItemText>
          <SelectItemIndicator>
            <Check size={18} />
          </SelectItemIndicator>
        </>
      )}
    </SelectItem>
  );
}
