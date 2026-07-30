import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { Alert, Button } from "@uds/react";
import { StatusInfo } from "@uds/react/icons";
import { Button as UiButton, EmptyState } from "@uds/react/ui";

describe("published package entry points", () => {
  it("loads the canonical React facade", () => {
    const html = renderToStaticMarkup(<Button>Continue</Button>);

    expect(html).toContain("uds-btn");
    expect(html).toContain("Continue");
  });

  it("loads the stable UI-only subpath", () => {
    const html = renderToStaticMarkup(
      <EmptyState title="No projects" action={<UiButton>Create project</UiButton>} />,
    );

    expect(html).toContain("data-slot=\"empty-state\"");
    expect(html).toContain("Create project");
  });

  it("loads status icons through their dedicated subpath", () => {
    const html = renderToStaticMarkup(
      <Alert variant="info" icon={<StatusInfo />}>
        Informational update
      </Alert>,
    );

    expect(html).toContain("aria-hidden=\"true\"");
    expect(html).toContain("Informational update");
  });
});
