import type { Meta, StoryObj } from "@storybook/react";

import {
  Button,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  Input,
  Label,
  RadioGroup,
  RadioGroupItem,
  Separator,
  Textarea,
} from "@uds/react";

const meta = {
  title: "Patterns/SimpleForm",
  tags: ["autodocs"],
  parameters: { layout: "centered" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const ProfileCard: Story = {
  render: () => (
    <Card className="w-96">
      <CardHeader>
        <CardTitle>Profile</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor="name">Name</Label>
          <Input id="name" placeholder="Ada Lovelace" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="bio">Bio</Label>
          <Textarea id="bio" placeholder="Short bio" />
        </div>
        <Separator />
        <div className="grid gap-2">
          <Label>Role</Label>
          <RadioGroup defaultValue="editor">
            <div className="flex items-center gap-2">
              <RadioGroupItem value="viewer" id="r-viewer" />
              <Label htmlFor="r-viewer">Viewer</Label>
            </div>
            <div className="flex items-center gap-2">
              <RadioGroupItem value="editor" id="r-editor" />
              <Label htmlFor="r-editor">Editor</Label>
            </div>
          </RadioGroup>
        </div>
      </CardContent>
      <CardFooter className="justify-end gap-2">
        <Button variant="outline">Cancel</Button>
        <Button>Save</Button>
      </CardFooter>
    </Card>
  ),
};
