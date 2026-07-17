import type { Meta, StoryObj } from "@storybook/react";

import { Heading, Text } from "@uds/react";

const meta = {
  title: "Components/Typography",
  component: Heading,
  tags: ["autodocs"],
} satisfies Meta<typeof Heading>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Headings: Story = {
  render: () => (
    <div className="flex flex-col gap-2">
      <Heading level="h1">Heading 1</Heading>
      <Heading level="h2">Heading 2</Heading>
      <Heading level="h3">Heading 3</Heading>
      <Text>Body text for contrast.</Text>
      <Text tone="muted">Muted helper text.</Text>
    </div>
  ),
};
