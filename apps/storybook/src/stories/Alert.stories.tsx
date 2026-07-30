import type { Meta, StoryObj } from "@storybook/react";

import { Alert } from "@uds/react";
import {
  StatusDanger,
  StatusInfo,
  StatusSuccess,
  StatusWarning,
} from "@uds/react/icons";

const meta = {
  title: "Components/Alert",
  component: Alert,
  tags: ["autodocs"],
  args: {
    title: "Heads up",
    children: "Supporting detail for this alert.",
    variant: "neutral",
  },
  argTypes: {
    variant: {
      control: "select",
      options: ["danger", "warning", "success", "neutral", "info"],
    },
  },
} satisfies Meta<typeof Alert>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Neutral: Story = {};

export const Danger: Story = {
  args: {
    variant: "danger",
    title: "Action required",
    icon: <StatusDanger />,
    children: "Billing failed. Update your payment method.",
  },
};

export const Warning: Story = {
  args: {
    variant: "warning",
    title: "Degraded performance",
    icon: <StatusWarning />,
    children: "Latency is elevated in us-east-1.",
  },
};

export const Success: Story = {
  args: {
    variant: "success",
    title: "Deployed",
    icon: <StatusSuccess />,
    children: "Release v0.1.0 is live.",
  },
};

export const Info: Story = {
  args: {
    variant: "info",
    title: "Maintenance window",
    icon: <StatusInfo />,
    children: "Scheduled for Sunday 02:00 UTC.",
  },
};
