import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes, ReactNode } from "react";

import { cn } from "../lib/cn";

const alertVariants = cva(
  "uds-alert relative w-full rounded-md border px-3 py-2.5 text-sm",
  {
    variants: {
      variant: {
        danger: "border-destructive/30 bg-destructive/5 text-destructive",
        warning:
          "border-status-warning/35 bg-status-warning/10 text-foreground",
        success:
          "border-status-success/30 bg-status-success/10 text-foreground",
        neutral: "border-border bg-muted text-foreground",
        info: "border-primary/25 bg-primary/5 text-foreground",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  },
);

export type AlertProps = HTMLAttributes<HTMLDivElement> &
  VariantProps<typeof alertVariants> & {
    title?: ReactNode;
    /** Optional status icon (product passes SVG / own icon). */
    icon?: ReactNode;
  };

export function Alert({
  className,
  variant = "neutral",
  title,
  icon,
  children,
  ...props
}: AlertProps) {
  const role = variant === "danger" ? "alert" : "status";

  return (
    <div
      role={role}
      data-slot="alert"
      className={cn(alertVariants({ variant }), className)}
      {...props}
    >
      <div className="flex gap-2">
        {icon ? (
          <span className="mt-0.5 inline-flex shrink-0 [&_svg]:size-4" aria-hidden>
            {icon}
          </span>
        ) : null}
        <div className="min-w-0 flex-1 leading-relaxed">
          {title ? <p className="mb-0.5 font-medium">{title}</p> : null}
          {children}
        </div>
      </div>
    </div>
  );
}

export { alertVariants };
