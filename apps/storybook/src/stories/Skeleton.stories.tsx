import type { Meta, StoryObj } from "@storybook/react";

import { Skeleton } from "@uds/react";

const meta = {
  title: "Components/Skeleton",
  component: Skeleton,
  tags: ["autodocs"],
} satisfies Meta<typeof Skeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Block: Story = {
  args: {
    className: "h-4 w-48",
  },
};

export const CardPlaceholder: Story = {
  render: () => (
    <div className="flex w-64 flex-col gap-2 rounded-lg border border-border p-4">
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-1/2" />
    </div>
  ),
};
