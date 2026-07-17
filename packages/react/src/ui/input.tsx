"use client";

import type { InputHTMLAttributes } from "react";

import { cn } from "../lib/cn";

/**
 * Shared input chrome — form fills use elevated **card** surface on canvas
 * background (not transparent wash).
 */
export const inputBaseClass =
  "uds-input flex h-10 w-full rounded-md border border-input bg-card px-3 py-2 text-sm text-card-foreground shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-destructive";

export type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "className"> & {
  className?: string;
  /** Maps to `aria-invalid` for a11y + invalid border styles. */
  isInvalid?: boolean;
};

export function Input({ className, isInvalid, type = "text", ...props }: InputProps) {
  return (
    <input
      type={type}
      data-slot="input"
      aria-invalid={isInvalid || undefined}
      className={cn(inputBaseClass, className)}
      {...props}
    />
  );
}
