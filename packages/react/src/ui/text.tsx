import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";

import { cn } from "../lib/cn";

const textVariants = cva("font-sans", {
  variants: {
    size: {
      body: "text-sm leading-relaxed",
      caption: "text-xs leading-normal",
      lead: "text-base leading-relaxed",
    },
    tone: {
      default: "text-foreground",
      muted: "text-muted-foreground",
      danger: "text-destructive",
    },
  },
  defaultVariants: {
    size: "body",
    tone: "default",
  },
});

export type TextProps = HTMLAttributes<HTMLElement> &
  VariantProps<typeof textVariants> & {
    /** Render as a different element (span, div, label, …). */
    as?: "p" | "span" | "div" | "label";
  };

export function Text({
  className,
  size = "body",
  tone = "default",
  as: Comp = "p",
  ...props
}: TextProps) {
  return (
    <Comp
      data-slot="text"
      className={cn(textVariants({ size, tone }), className)}
      {...props}
    />
  );
}

export { textVariants };
