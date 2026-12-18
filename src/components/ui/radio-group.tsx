"use client";
import type { ComponentProps } from "react";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup as Group } from "@base-ui/react/radio-group";
import { cn } from "@/lib/utils";
export function RadioGroup({
  className,
  ...props
}: ComponentProps<typeof Group>) {
  return (
    <Group
      className={(state) =>
        cn(
          "grid gap-3",
          typeof className === "function" ? className(state) : className,
        )
      }
      {...props}
    />
  );
}
export function RadioGroupItem({
  className,
  ...props
}: ComponentProps<typeof Radio.Root>) {
  return (
    <Radio.Root
      className={(state) =>
        cn(
          "grid size-6 cursor-pointer place-items-center rounded-full border-[2.5px] border-current data-[disabled]:opacity-50 focus-visible:outline-offset-4",
          typeof className === "function" ? className(state) : className,
        )
      }
      {...props}
    >
      <Radio.Indicator className="size-3 rounded-full bg-current" />
    </Radio.Root>
  );
}
