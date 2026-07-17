"use client";

import { Button, Heading, Text, useTheme } from "@uds/react";

function ThemeToggle() {
  const { theme, resolvedTheme, setTheme } = useTheme();

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      Theme: {theme === "system" ? `System (${resolvedTheme})` : theme}
    </Button>
  );
}

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-lg flex-col gap-6 bg-background px-4 py-10 text-foreground">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Heading level="h1">UDS Next playground</Heading>
          <Text tone="muted">
            Minimal App Router page with ThemeProvider + Button.
          </Text>
        </div>
        <ThemeToggle />
      </div>

      <div className="flex flex-wrap gap-2">
        <Button variant="primary">Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="destructive">Destructive</Button>
      </div>
    </main>
  );
}
