import type { Meta, StoryObj } from "@storybook/react";

import { Label, Textarea } from "@uds/react";

const meta = {
  title: "Components/Textarea",
  component: Textarea,
  tags: ["autodocs"],
  args: {
    placeholder: "Notes…",
  },
} satisfies Meta<typeof Textarea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithLabel: Story = {
  render: () => (
    <div className="grid w-80 gap-2">
      <Label htmlFor="notes">Notes</Label>
      <Textarea id="notes" placeholder="Write something…" />
    </div>
  ),
};
