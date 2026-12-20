"use client";
import type { ComponentProps } from "react";
import {
  Checkbox as SDKCheckbox,
  CheckboxIndicator,
} from "@ui-sdk/react/checkbox";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";
type Props = ComponentProps<typeof SDKCheckbox>;
type Change = NonNullable<Props["onCheckedChange"]>;

export function Checkbox({
  indeterminate,
  checked,
  onCheckedChange,
  className,
  ...props
}: Omit<Props, "onCheckedChange"> & {
  indeterminate?: boolean;
  onCheckedChange?: (checked: boolean, details: Parameters<Change>[1]) => void;
}) {
  return (
    <SDKCheckbox
      checked={indeterminate ? "indeterminate" : checked}
      onCheckedChange={(next, details) =>
        onCheckedChange?.(next === true, details)
      }
      className={(state) =>
        cn(
          "grid size-6 shrink-0 place-content-center border-[2.5px] border-current cursor-pointer data-[disabled]:opacity-40 focus-visible:outline-offset-4 active:bg-[var(--metro-accent,#1ba1e2)]",
          typeof className === "function" ? className(state) : className,
        )
      }
      {...props}
    >
      <CheckboxIndicator className="data-[indeterminate]:h-1 data-[indeterminate]:w-3 data-[indeterminate]:bg-current data-[indeterminate]:[&>svg]:hidden">
        <Check
          strokeWidth={3.7}
          size={23}
          className="-translate-y-0.5 translate-x-0.5"
        />
      </CheckboxIndicator>
    </SDKCheckbox>
  );
}
