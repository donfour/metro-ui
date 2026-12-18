"use client";
import { Slider as UI } from "@base-ui/react/slider";
import { cn } from "@/lib/utils";

export function Slider<Value extends number | readonly number[] = number>({
  className,
  "aria-label": label,
  "aria-labelledby": labelledBy,
  defaultValue,
  value,
  ...props
}: UI.Root.Props<Value> & { ref?: React.Ref<HTMLDivElement> }) {
  const values = value ?? defaultValue;
  return (
    <UI.Root<Value>
      defaultValue={defaultValue}
      value={value}
      className={(state) =>
        cn(
          "w-full h-10 data-[disabled]:opacity-40 data-[orientation=vertical]:w-10 data-[orientation=vertical]:h-40",
          typeof className === "function" ? className(state) : className,
        )
      }
      {...props}
    >
      <UI.Control className="flex h-full w-full cursor-pointer touch-none select-none items-center justify-center">
        <UI.Track className="relative h-2 w-full bg-current/25 data-[orientation=vertical]:h-full data-[orientation=vertical]:w-2">
          <UI.Indicator className="bg-[var(--metro-accent,#1ba1e2)]" />
          {Array.from(
            { length: Array.isArray(values) ? values.length : 1 },
            (_, i) => (
              <UI.Thumb
                key={i}
                index={i}
                aria-label={label}
                aria-labelledby={labelledBy}
                className="block w-3 h-7 bg-current has-focus-visible:outline-2 has-focus-visible:outline-offset-4 data-[orientation=vertical]:w-7 data-[orientation=vertical]:h-3"
              />
            ),
          )}
        </UI.Track>
      </UI.Control>
    </UI.Root>
  );
}
