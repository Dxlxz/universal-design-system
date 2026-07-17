import type { Meta, StoryObj } from "@storybook/react";

import { Input, Label } from "@uds/react";

const meta = {
  title: "Components/Input",
  component: Input,
  tags: ["autodocs"],
  args: {
    placeholder: "Type here…",
  },
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithLabel: Story = {
  render: (args) => (
    <div className="flex max-w-sm flex-col gap-1.5">
      <Label htmlFor="story-input">Email</Label>
      <Input id="story-input" type="email" {...args} />
    </div>
  ),
};

export const Invalid: Story = {
  args: {
    isInvalid: true,
    defaultValue: "not-an-email",
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
    defaultValue: "Read only value",
  },
};
