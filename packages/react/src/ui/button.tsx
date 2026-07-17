"use client";

import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes, MouseEvent, ReactNode } from "react";

import { cn } from "../lib/cn";

const buttonVariants = cva(
  // Layout utilities + `.uds-btn` for CSS-kit parity when `@uds/css` is loaded.
  "uds-btn inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "uds-btn--primary bg-primary text-primary-foreground hover:bg-primary/90",
        secondary:
          "uds-btn--secondary bg-secondary text-secondary-foreground hover:bg-secondary/80",
        outline:
          "uds-btn--outline border border-border bg-background hover:bg-muted hover:text-foreground",
        ghost: "uds-btn--ghost hover:bg-muted hover:text-foreground",
        destructive:
          "uds-btn--destructive bg-destructive text-destructive-foreground hover:bg-destructive/90",
        link: "uds-btn--link h-auto px-0 text-primary underline-offset-4 hover:underline",
      },
      size: {
        sm: "h-8 rounded-md px-3 text-xs",
        md: "h-10 px-4 py-2",
        lg: "h-12 rounded-md px-6",
        icon: "size-10",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

export type ButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className"> &
  VariantProps<typeof buttonVariants> & {
    className?: string;
    children?: ReactNode;
    /** Render as child element via Radix Slot (e.g. Next.js Link). */
    asChild?: boolean;
    /** Shows busy state; disables interaction. */
    isPending?: boolean;
    /** Optional label while pending (defaults to children). */
    pendingLabel?: ReactNode;
  };

export function Button({
  className,
  variant = "primary",
  size = "md",
  asChild = false,
  isPending = false,
  pendingLabel,
  disabled,
  type,
  onClick,
  children,
  ...props
}: ButtonProps) {
  const classes = cn(buttonVariants({ variant, size }), className);

  if (asChild) {
    return (
      <Slot className={classes} {...props}>
        {children}
      </Slot>
    );
  }

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    if (isPending) return;
    onClick?.(e);
  };

  return (
    <button
      type={type ?? "button"}
      className={classes}
      disabled={disabled || isPending}
      aria-busy={isPending || undefined}
      onClick={handleClick}
      {...props}
    >
      {isPending ? (
        <>
          <span
            className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
            aria-hidden
          />
          {pendingLabel ?? children}
        </>
      ) : (
        children
      )}
    </button>
  );
}

export { buttonVariants };
