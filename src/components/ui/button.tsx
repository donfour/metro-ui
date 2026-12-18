"use client";
import type { ComponentProps } from "react";
import { Button as BaseButton } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-none border-[2.5px] font-semibold leading-none cursor-pointer active:scale-[.975] motion-safe:transition-transform focus-visible:outline-2 focus-visible:outline-offset-4 disabled:opacity-40 disabled:pointer-events-none",
  {
    variants: {
      variant: {
        default:
          "border-current hover:bg-current/10 active:bg-[var(--metro-accent,#1ba1e2)]",
        accent:
          "bg-[var(--metro-accent,#1ba1e2)] text-[color:var(--metro-on-accent,black)] border-transparent hover:brightness-110",
        ghost: "border-transparent hover:bg-current/10",
      },
      size: {
        default: "h-10 min-w-24 px-4 text-base",
        sm: "h-8 px-3 text-sm",
        icon: "size-10",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);
export function Button({
  variant,
  size,
  className,
  ...props
}: ComponentProps<typeof BaseButton> & VariantProps<typeof buttonVariants>) {
  return (
    <BaseButton
      className={(state) =>
        cn(
          buttonVariants({ variant, size }),
          typeof className === "function" ? className(state) : className,
        )
      }
      {...props}
    />
  );
}
