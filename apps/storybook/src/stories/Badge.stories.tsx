import type { Meta, StoryObj } from "@storybook/react";

import { Badge } from "@uds/react";
import {
  StatusDanger,
  StatusInfo,
  StatusNeutral,
  StatusSuccess,
  StatusWarning,
} from "@uds/react/icons";

const meta = {
  title: "Components/Badge",
  component: Badge,
  tags: ["autodocs"],
  args: {
    children: "Status",
    variant: "neutral",
  },
  argTypes: {
    variant: {
      control: "select",
      options: ["primary", "danger", "warning", "success", "neutral", "info"],
    },
  },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Neutral: Story = {};

export const WithIcons: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Badge variant="danger" icon={<StatusDanger />}>
        Danger
      </Badge>
      <Badge variant="warning" icon={<StatusWarning />}>
        Warning
      </Badge>
      <Badge variant="success" icon={<StatusSuccess />}>
        Success
      </Badge>
      <Badge variant="info" icon={<StatusInfo />}>
        Info
      </Badge>
      <Badge variant="neutral" icon={<StatusNeutral />}>
        Neutral
      </Badge>
      <Badge variant="primary">Primary</Badge>
    </div>
  ),
};
