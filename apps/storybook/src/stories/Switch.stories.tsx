import type { Meta, StoryObj } from "@storybook/react";

import { Label, Switch } from "@uds/react";

const meta = {
  title: "Components/Switch",
  component: Switch,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithLabel: Story = {
  render: () => (
    <div className="flex items-center gap-2">
      <Switch id="notify" />
      <Label htmlFor="notify">Email notifications</Label>
    </div>
  ),
};
