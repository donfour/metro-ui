"use client";
import type { ComponentProps } from "react";
import {
  Slider as SDKSlider,
  SliderControl,
  SliderIndicator,
  SliderTrack,
  SliderThumb,
} from "@ui-sdk/react/slider";
import { cn } from "@/lib/utils";

type SliderValue = number | readonly number[];
type Mutable<T> = T extends readonly number[] ? [...T] : T;
type Props<Value extends SliderValue> = ComponentProps<
  typeof SDKSlider<Mutable<Value>>
>;

// UI SDK takes mutable arrays. Keep readonly ranges valid for Metro callers.
function sliderValue<T extends SliderValue | undefined>(value: T): Mutable<T> {
  return (Array.isArray(value) ? [...value] : value) as Mutable<T>;
}

export function Slider<Value extends SliderValue = number>({
  onValueCommitted,
  onValueCommit,
  className,
  "aria-label": label,
  "aria-labelledby": labelledBy,
  defaultValue,
  value,
  ...props
}: Omit<Props<Value>, "value" | "defaultValue"> & {
  value?: Value;
  defaultValue?: Value;
  onValueCommitted?: Props<Value>["onValueCommit"];
}) {
  const values = value ?? defaultValue;
  return (
    <SDKSlider<Mutable<Value>>
      onValueCommit={onValueCommit ?? onValueCommitted}
      defaultValue={sliderValue(defaultValue)}
      value={sliderValue(value)}
      className={(state) =>
        cn(
          "w-full h-10 data-[disabled]:opacity-40 data-[orientation=vertical]:w-10 data-[orientation=vertical]:h-40",
          typeof className === "function" ? className(state) : className,
        )
      }
      {...props}
    >
      <SliderControl className="flex h-full w-full cursor-pointer touch-none select-none items-center justify-center">
        <SliderTrack className="relative h-2 w-full bg-current/25 data-[orientation=vertical]:h-full data-[orientation=vertical]:w-2">
          <SliderIndicator className="bg-[var(--metro-accent,#1ba1e2)]" />
          {Array.from(
            { length: Array.isArray(values) ? values.length : 1 },
            (_, i) => (
              <SliderThumb
                key={i}
                index={i}
                aria-label={label}
                aria-labelledby={labelledBy}
                className="block w-3 h-7 bg-current has-focus-visible:outline-2 has-focus-visible:outline-offset-4 data-[orientation=vertical]:w-7 data-[orientation=vertical]:h-3"
              />
            ),
          )}
        </SliderTrack>
      </SliderControl>
    </SDKSlider>
  );
}
