import type { HTMLAttributes, ReactNode } from "react";

import { cn } from "../lib/cn";

export type EmptyStateProps = HTMLAttributes<HTMLDivElement> & {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  /** Recommended for product screens — reinforcement, not sole meaning. */
  icon?: ReactNode;
};

export function EmptyState({
  title,
  description,
  action,
  icon,
  className,
  ...props
}: EmptyStateProps) {
  return (
    <div
      data-slot="empty-state"
      className={cn(
        "flex flex-col items-center rounded-lg border border-dashed border-border px-4 py-8 text-center",
        className,
      )}
      {...props}
    >
      {icon ? (
        <div
          className="mb-3 inline-flex size-10 items-center justify-center rounded-md bg-muted text-muted-foreground [&_svg]:size-5"
          aria-hidden
        >
          {icon}
        </div>
      ) : null}
      <p className="text-sm font-medium text-foreground">{title}</p>
      {description ? (
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>
      ) : null}
      {action ? <div className="mt-4 flex justify-center gap-2">{action}</div> : null}
    </div>
  );
}
