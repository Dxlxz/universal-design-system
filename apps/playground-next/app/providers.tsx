"use client";

import type { ReactNode } from "react";

import { ThemeProvider } from "@uds/react";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider defaultTheme="system" storageKey="uds-playground-next-theme">
      {children}
    </ThemeProvider>
  );
}
