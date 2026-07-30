import type { Meta, StoryObj } from "@storybook/react";

import { Button, EmptyState } from "@uds/react/ui";

const meta = {
  title: "Components/EmptyState",
  component: EmptyState,
  tags: ["autodocs"],
} satisfies Meta<typeof EmptyState>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    title: "No items yet",
    description: "Create your first item to get started.",
    action: <Button>Add item</Button>,
  },
};

export const TitleOnly: Story = {
  args: {
    title: "Nothing here",
  },
};
