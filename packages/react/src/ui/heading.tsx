import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";
import { createElement } from "react";

import { cn } from "../lib/cn";

const headingVariants = cva("font-sans text-foreground tracking-tight", {
  variants: {
    level: {
      h1: "text-3xl font-semibold",
      h2: "text-2xl font-semibold",
      h3: "text-xl font-semibold",
      h4: "text-lg font-medium",
      h5: "text-base font-medium",
      h6: "text-sm font-medium",
    },
  },
  defaultVariants: {
    level: "h2",
  },
});

export type HeadingProps = HTMLAttributes<HTMLHeadingElement> &
  VariantProps<typeof headingVariants> & {
    /** Semantic heading level — also selects type scale styles. */
    level?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
  };

export function Heading({ className, level = "h2", ...props }: HeadingProps) {
  return createElement(level, {
    "data-slot": "heading",
    className: cn(headingVariants({ level }), className),
    ...props,
  });
}

export { headingVariants };
