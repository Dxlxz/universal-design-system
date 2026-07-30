import { useState } from "react";

import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  EmptyState,
  Heading,
  Input,
  Label,
  StatusDanger,
  StatusInfo,
  StatusSuccess,
  StatusWarning,
  Text,
  useTheme,
} from "@uds/react";

import { ItemsApiDemo } from "./ItemsApiDemo";

function ThemeToggle() {
  const { theme, resolvedTheme, setTheme } = useTheme();

  const cycle = () => {
    if (theme === "light") setTheme("dark");
    else if (theme === "dark") setTheme("system");
    else setTheme("light");
  };

  const label =
    theme === "system"
      ? `System (${resolvedTheme})`
      : theme === "dark"
        ? "Dark"
        : "Light";

  return (
    <Button variant="outline" size="sm" onClick={cycle} aria-label="Cycle color theme">
      Theme: {label}
    </Button>
  );
}

function SettingsForm() {
  const [name, setName] = useState("Ada Lovelace");
  const [email, setEmail] = useState("ada@example.com");
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const emailInvalid = email.length > 0 && !email.includes("@");

  const onSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(false);
    if (emailInvalid || !name.trim()) {
      setError("Fix the highlighted fields before saving.");
      return;
    }
    setError(null);
    setSaved(true);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile</CardTitle>
        <CardDescription>Name and contact used across the product.</CardDescription>
      </CardHeader>
      <form onSubmit={onSave}>
        <CardContent className="flex flex-col gap-4">
          {error ? (
            <Alert variant="danger" title="Could not save" icon={<StatusDanger />}>
              {error}
            </Alert>
          ) : null}
          {saved ? (
            <Alert variant="success" title="Saved" icon={<StatusSuccess />}>
              Profile settings updated.
            </Alert>
          ) : null}

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="settings-name">Display name</Label>
            <Input
              id="settings-name"
              name="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="settings-email">Email</Label>
            <Input
              id="settings-email"
              name="email"
              type="email"
              value={email}
              isInvalid={emailInvalid}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
            {emailInvalid ? (
              <Text size="caption" tone="danger">
                Enter a valid email address.
              </Text>
            ) : null}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="settings-timezone">Timezone</Label>
            <Input
              id="settings-timezone"
              name="timezone"
              defaultValue="UTC"
              readOnly
              aria-readonly="true"
            />
          </div>
        </CardContent>
        <CardFooter className="justify-end">
          <Button type="button" variant="outline" onClick={() => setError(null)}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            Save
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}

function DashboardGlance() {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <CardDescription>Active users</CardDescription>
            <CardTitle className="text-2xl tabular-nums">1,284</CardTitle>
          </CardHeader>
          <CardContent>
            <Badge variant="success" icon={<StatusSuccess />}>
              Clear
            </Badge>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Open incidents</CardDescription>
            <CardTitle className="text-2xl tabular-nums">3</CardTitle>
          </CardHeader>
          <CardContent>
            <Badge variant="warning" icon={<StatusWarning />}>
              Warning
            </Badge>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>API latency p95</CardDescription>
            <CardTitle className="text-2xl tabular-nums">142ms</CardTitle>
          </CardHeader>
          <CardContent>
            <Badge variant="info" icon={<StatusInfo />}>
              Info
            </Badge>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent activity</CardTitle>
          <CardDescription>Empty state when the feed has nothing to show.</CardDescription>
        </CardHeader>
        <CardContent>
          <EmptyState
            title="No activity yet"
            description="Events will appear here once your workspace has traffic."
            action={
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="primary" size="sm">
                    Invite teammate
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Invite teammate</DialogTitle>
                    <DialogDescription>
                      Send an email invite. They will join with the default role.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="flex flex-col gap-1.5 px-5 py-4">
                    <Label htmlFor="invite-email">Email</Label>
                    <Input id="invite-email" type="email" placeholder="name@company.com" />
                  </div>
                  <DialogFooter>
                    <DialogClose asChild>
                      <Button variant="outline">Cancel</Button>
                    </DialogClose>
                    <DialogClose asChild>
                      <Button variant="primary">Send invite</Button>
                    </DialogClose>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            }
          />
        </CardContent>
      </Card>
    </div>
  );
}

function AppNavigation({ mobile = false }: { mobile?: boolean }) {
  const linkClass =
    "rounded-sm px-3 py-2 text-sm font-medium text-muted-foreground transition-colors duration-[var(--duration-fast)] hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <nav
      aria-label="Primary navigation"
      className={mobile ? "flex flex-wrap gap-1" : "flex flex-col gap-1"}
    >
      <a className={linkClass} href="#full-stack">
        Full-stack slice
      </a>
      <a className={linkClass} href="#settings">
        Settings
      </a>
      <a className={linkClass} href="#dashboard">
        Dashboard
      </a>
      <a className={linkClass} href="#components">
        Components
      </a>
    </nav>
  );
}

export function App() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <a
        href="#main-content"
        className="sr-only fixed left-4 top-4 z-50 rounded-sm bg-primary px-3 py-2 text-sm font-medium text-primary-foreground focus:not-sr-only"
      >
        Skip to main content
      </a>

      <header className="border-b border-border bg-card">
        <div className="uds-page flex items-center justify-between gap-4 py-3">
          <div>
            <Heading level="h1" className="text-lg">
              UDS Vite playground
            </Heading>
            <Text size="caption" tone="muted">
              Day-one: responsive app shell · live API · settings · dashboard
            </Text>
          </div>
          <ThemeToggle />
        </div>
        <div className="border-t border-border lg:hidden">
          <div className="uds-page py-2">
            <AppNavigation mobile />
          </div>
        </div>
      </header>

      <div className="uds-page grid gap-6 lg:grid-cols-4">
        <aside className="hidden lg:col-span-1 lg:block">
          <div className="rounded-md border border-border bg-card p-2">
            <Text size="caption" tone="muted" className="px-3 py-2 font-medium">
              Workspace
            </Text>
            <AppNavigation />
          </div>
        </aside>

        <main
          id="main-content"
          tabIndex={-1}
          className="flex min-w-0 flex-col gap-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background lg:col-span-3"
        >
          <section id="full-stack" className="flex flex-col gap-3">
            <Heading level="h2">Full-stack slice</Heading>
            <Text tone="muted">
              Run <code className="text-xs">pnpm day1</code> so API (:8787) and this
              UI (:5173) start together. Loading / empty / error are required.
            </Text>
            <ItemsApiDemo />
          </section>

          <section id="settings" className="flex flex-col gap-3">
            <Heading level="h2">Settings</Heading>
            <Text tone="muted">
              Card surfaces on canvas background; primary CTA once per form.
            </Text>
            <SettingsForm />
          </section>

          <section id="dashboard" className="flex flex-col gap-3">
            <Heading level="h2">Dashboard glance</Heading>
            <Text tone="muted">
              KPI cards, status badges (icon + label + color), and empty + dialog.
            </Text>
            <DashboardGlance />
          </section>

          <section id="components" className="flex flex-col gap-3">
            <Heading level="h2">Kit samples</Heading>
            <div className="flex flex-wrap gap-2">
              <Button variant="primary">Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="destructive">Destructive</Button>
              <Badge variant="danger" icon={<StatusDanger />}>
                Danger
              </Badge>
              <Badge variant="neutral">Neutral</Badge>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
