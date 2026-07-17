import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { Button } from "../src/ui/button";
import { cn } from "../src/lib/cn";

describe("Button", () => {
  it("renders a button with primary variant by default", () => {
    const html = renderToStaticMarkup(<Button>Continue</Button>);
    expect(html).toContain("Continue");
    expect(html).toContain('type="button"');
    expect(html).toContain("bg-primary");
    expect(html).toContain("uds-btn");
  });

  it("applies outline variant and sm size", () => {
    const html = renderToStaticMarkup(
      <Button variant="outline" size="sm">
        Edit
      </Button>,
    );
    expect(html).toContain("border-border");
    expect(html).toContain("h-8");
  });

  it("disables when isPending", () => {
    const html = renderToStaticMarkup(<Button isPending>Save</Button>);
    expect(html).toContain("disabled");
    expect(html).toContain('aria-busy="true"');
  });

  it("merges custom className via cn", () => {
    const html = renderToStaticMarkup(
      <Button className={cn("mt-2", "w-full")}>Full</Button>,
    );
    expect(html).toContain("mt-2");
    expect(html).toContain("w-full");
  });
});
