import type { Preview } from "@storybook/react";

import { ThemeProvider } from "@uds/react";

import "../src/index.css";

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    layout: "padded",
    a11y: {
      // Surface serious/critical violations as errors when Storybook checks run.
      test: "error",
    },
  },
  decorators: [
    (Story) => (
      <ThemeProvider defaultTheme="light" storageKey={null}>
        <div className="min-h-[120px] bg-background p-4 text-foreground">
          <Story />
        </div>
      </ThemeProvider>
    ),
  ],
};

export default preview;
