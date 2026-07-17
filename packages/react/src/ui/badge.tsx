import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes, ReactNode } from "react";

import { cn } from "../lib/cn";

const badgeVariants = cva(
  "uds-badge inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[11px] font-medium uppercase tracking-wide",
  {
    variants: {
      variant: {
        primary: "border-primary/40 bg-primary/10 text-primary",
        danger:
          "border-destructive/40 bg-destructive/10 text-destructive",
        warning:
          "border-status-warning/40 bg-status-warning/10 text-status-warning-foreground",
        success:
          "border-status-success/40 bg-status-success/10 text-status-success-foreground",
        neutral: "border-border bg-muted text-muted-foreground",
        info: "border-status-info/40 bg-status-info/10 text-status-info-foreground",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  },
);

export type BadgeProps = HTMLAttributes<HTMLSpanElement> &
  VariantProps<typeof badgeVariants> & {
    /**
     * Optional status icon. Meaning must come from visible text + color;
     * icon is reinforcement only (never color-only).
     */
    icon?: ReactNode;
  };

export function Badge({ className, variant, icon, children, ...props }: BadgeProps) {
  return (
    <span
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    >
      {icon ? (
        <span className="inline-flex shrink-0 [&_svg]:size-3" aria-hidden>
          {icon}
        </span>
      ) : null}
      {children}
    </span>
  );
}

export { badgeVariants };
