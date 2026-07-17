"use client";

import type { TextareaHTMLAttributes } from "react";

import { cn } from "../lib/cn";
import { inputBaseClass } from "./input";

export type TextareaProps = Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  "className"
> & {
  className?: string;
  /** Maps to `aria-invalid` for a11y + invalid border styles. */
  isInvalid?: boolean;
};

export function Textarea({ className, isInvalid, ...props }: TextareaProps) {
  return (
    <textarea
      data-slot="textarea"
      aria-invalid={isInvalid || undefined}
      className={cn(
        inputBaseClass,
        "uds-textarea min-h-[5rem] h-auto resize-y",
        className,
      )}
      {...props}
    />
  );
}
