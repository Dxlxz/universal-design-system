import { fireEvent, render, screen } from "@testing-library/react";
import { configureAxe } from "vitest-axe";
import { describe, expect, it } from "vitest";

import { Alert } from "../src/ui/alert";
import { Button } from "../src/ui/button";
import { Checkbox } from "../src/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "../src/ui/dialog";
import { EmptyState } from "../src/ui/empty-state";
import { Input } from "../src/ui/input";
import { Label } from "../src/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../src/ui/select";
import { Switch } from "../src/ui/switch";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../src/ui/tooltip";

// jsdom has no canvas implementation, so axe cannot calculate rendered contrast here.
// Browser smoke remains responsible for rendered-page checks.
const axe = configureAxe({
  rules: {
    "color-contrast": { enabled: false },
  },
});

async function expectNoAccessibilityViolations(element: HTMLElement) {
  const results = await axe(element);
  expect(results.violations).toEqual([]);
}

describe("stable facade semantics", () => {
  it("uses clear live-region roles and keeps decorative feedback icons hidden", async () => {
    const { container } = render(
      <section>
        <Alert variant="danger" title="Save failed" icon={<svg data-testid="danger-icon" />}>
          Update the invalid fields and try again.
        </Alert>
        <Alert variant="success" title="Saved">
          Your profile is up to date.
        </Alert>
        <EmptyState
          title="No projects yet"
          description="Create a project to begin organizing work."
          action={<Button>Create project</Button>}
        />
      </section>,
    );

    expect(screen.getByRole("alert").textContent).toContain("Save failed");
    expect(screen.getByRole("status").textContent).toContain("Saved");
    expect(screen.getByTestId("danger-icon").closest("span")?.getAttribute("aria-hidden")).toBe(
      "true",
    );
    expect(screen.getByRole("button", { name: "Create project" })).toBeTruthy();

    await expectNoAccessibilityViolations(container);
  });

  it("preserves form control labels, invalid state, and checked state", async () => {
    const { container } = render(
      <section>
        <Label htmlFor="work-email">Work email</Label>
        <Input id="work-email" type="email" isInvalid />

        <div>
          <Checkbox id="updates" />
          <Label htmlFor="updates">Receive updates</Label>
        </div>

        <div>
          <Switch id="compact-mode" />
          <Label htmlFor="compact-mode">Compact mode</Label>
        </div>

        <Label htmlFor="timezone">Timezone</Label>
        <Select defaultValue="utc">
          <SelectTrigger id="timezone" isInvalid>
            <SelectValue placeholder="Choose a timezone" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="utc">UTC</SelectItem>
            <SelectItem value="europe-paris">Europe/Paris</SelectItem>
          </SelectContent>
        </Select>
      </section>,
    );

    const email = screen.getByLabelText("Work email");
    const checkbox = screen.getByRole("checkbox", { name: "Receive updates" });
    const switchControl = screen.getByRole("switch", { name: "Compact mode" });
    const timezone = screen.getByRole("combobox", { name: "Timezone" });

    expect(email.getAttribute("aria-invalid")).toBe("true");
    expect(checkbox.getAttribute("aria-checked")).toBe("false");
    expect(switchControl.getAttribute("aria-checked")).toBe("false");
    expect(timezone.getAttribute("aria-invalid")).toBe("true");

    fireEvent.click(checkbox);
    fireEvent.click(switchControl);

    expect(checkbox.getAttribute("aria-checked")).toBe("true");
    expect(switchControl.getAttribute("aria-checked")).toBe("true");

    await expectNoAccessibilityViolations(container);
  });

  it("exposes a named, described modal dialog", async () => {
    render(
      <Dialog defaultOpen>
        <DialogContent>
          <DialogTitle>Invite teammate</DialogTitle>
          <DialogDescription>They will receive an email invitation.</DialogDescription>
          <Button>Send invite</Button>
        </DialogContent>
      </Dialog>,
    );

    const dialog = await screen.findByRole("dialog", { name: "Invite teammate" });

    expect(dialog.getAttribute("aria-describedby")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Send invite" })).toBeTruthy();

    await expectNoAccessibilityViolations(document.body);
  });

  it("connects open tooltip content to its trigger", async () => {
    render(
      <TooltipProvider delayDuration={0}>
        <Tooltip defaultOpen>
          <TooltipTrigger asChild>
            <Button variant="outline">What is this?</Button>
          </TooltipTrigger>
          <TooltipContent>Explains the chosen setting.</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );

    const tooltip = await screen.findByRole("tooltip");
    const tooltipTrigger = screen.getByRole("button", { name: "What is this?" });

    expect(tooltipTrigger.getAttribute("aria-describedby")).toBe(tooltip.id);
  });
});
