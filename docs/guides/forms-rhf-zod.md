# Forms: React Hook Form + Zod + UDS

**Purpose:** Build product forms with **React Hook Form + Zod** and `@uds/react` controls — labels, linked errors, card-surface fills, submit pending, and no dual form kits.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Last updated:** 2026-07-17

**Decision defaults:**

| Field | Value |
|-------|--------|
| Form library | **React Hook Form** ⭐ |
| Schema | **Zod** ⭐ via `@hookform/resolvers` |
| UI | **`@uds/react` only** (never raw Radix / second form kit chrome) |
| Validation timing | On submit + field errors ⭐ (not every keystroke) |
| Surfaces | Inputs use **`bg-card`** (elevated) on canvas — not transparent wash |

**Companions:**

- Research: [`docs/research/top-forms-validation-2026.md`](../research/top-forms-validation-2026.md)
- Decisions: [`agents/decisions/ux.md`](../../agents/decisions/ux.md) · [`agents/decisions/a11y.md`](../../agents/decisions/a11y.md) · [`agents/decisions/tech-stack.md`](../../agents/decisions/tech-stack.md) · [`agents/decisions/content.md`](../../agents/decisions/content.md)
- Protocol: [`agents/decisions/00-decision-protocol.md`](../../agents/decisions/00-decision-protocol.md)
- Checklist: [`agents/PR-CHECKLIST-UI.md`](../../agents/PR-CHECKLIST-UI.md)

---

## 0. Hard rules (do not break)

1. **One form lib + one schema** — RHF *or* Conform *or* TanStack Form; Zod *or* Valibot. No Formik + RHF, no Yup leftovers + Zod.
2. **Visible labels always** — placeholder is not a label.
3. **Errors linked** — `aria-invalid` + `aria-describedby` → error (and helper) ids.
4. **Status = icon + label + color** when showing form-level alerts — never color alone.
5. **Semantic tokens only** — `border-destructive`, `text-muted-foreground`, etc. No raw hex/OKLCH in features.
6. **Card surface fills** — `Input` / `Textarea` / `SelectTrigger` ship `bg-card`.
7. **Server always re-validates** — client Zod is UX; trust nothing at the API boundary.
8. **Submit UX** — disable double-submit (`Button` `isPending`); keep values on failure.

---

## 1. Install (consumer app)

```bash
pnpm add react-hook-form zod @hookform/resolvers
# peers already required for UDS React path:
# @uds/css @uds/tailwind @uds/react tailwindcss@^4 react react-dom
```

Wire CSS in fixed order (see [`greenfield-app.md`](./greenfield-app.md)):

```css
@import "tailwindcss";
@import "@uds/css";
@import "@uds/tailwind/theme-inline.css";
```

---

## 2. Field recipe (label + control + error)

UDS does **not** ship a monolithic `Field` component in 0.1. Compose **Label + control + helper/error** every time. Copy this pattern into `components/ui/field.tsx` (or feature-local helper) if you want DRY.

### Canonical Field helper (recommended local)

```tsx
// components/forms/field.tsx — product app, not @uds/react core
import type { ReactNode } from "react";
import { Label, Text, cn } from "@uds/react";

type FieldProps = {
  id: string;
  label: ReactNode;
  children: ReactNode;
  description?: ReactNode;
  error?: string;
  className?: string;
  /** When true, label shows required marker (text, not color-only). */
  required?: boolean;
};

export function Field({
  id,
  label,
  children,
  description,
  error,
  className,
  required,
}: FieldProps) {
  const descriptionId = description ? `${id}-description` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [descriptionId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cn("flex flex-col gap-1.5", className)} data-slot="field">
      <Label htmlFor={id}>
        {label}
        {required ? (
          <span className="text-muted-foreground"> (required)</span>
        ) : null}
      </Label>
      {/* Clone pattern: parent passes aria props into control via render props or children-as-fn */}
      <div data-slot="field-control" data-describedby={describedBy}>
        {children}
      </div>
      {description ? (
        <Text id={descriptionId} size="caption" tone="muted">
          {description}
        </Text>
      ) : null}
      {error ? (
        <p
          id={errorId}
          role="alert"
          className="text-sm text-destructive"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
```

> **A11y note:** Put `id`, `aria-invalid`, and `aria-describedby` on the **focusable control**, not only on a wrapper. See step 3.

---

## 3. Schema + `useForm` + `zodResolver`

```tsx
import { z } from "zod";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Button,
  Input,
  Label,
  Textarea,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  Checkbox,
  Alert,
  StatusDanger,
} from "@uds/react";

const profileSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  displayName: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(80, "Name must be 80 characters or fewer"),
  role: z.enum(["viewer", "editor", "admin"], {
    required_error: "Choose a role",
  }),
  bio: z.string().max(500, "Bio must be 500 characters or fewer").optional(),
  acceptTerms: z.literal(true, {
    errorMap: () => ({ message: "You must accept the terms to continue" }),
  }),
});

type ProfileForm = z.infer<typeof profileSchema>;
```

### Wire the form

```tsx
export function ProfileForm({
  onSubmit,
}: {
  onSubmit: (data: ProfileForm) => Promise<void>;
}) {
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting, isSubmitSuccessful },
  } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      email: "",
      displayName: "",
      role: undefined,
      bio: "",
      acceptTerms: undefined as unknown as true,
    },
    mode: "onSubmit", // ⭐ default UX — avoid keystroke nags
  });

  const onValid = async (data: ProfileForm) => {
    try {
      await onSubmit(data);
    } catch (err) {
      // Map server field errors when available
      setError("root", {
        message:
          err instanceof Error
            ? err.message
            : "We could not save your profile. Try again.",
      });
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onValid)}
      className="mx-auto flex max-w-md flex-col gap-4 rounded-lg border border-border bg-card p-6 shadow-sm"
      noValidate // Zod owns client messages; browser tooltip soup is debt
    >
      {/* Form-level error summary (long forms / server) */}
      {errors.root?.message ? (
        <Alert variant="danger" title="Could not save" icon={<StatusDanger />}>
          {errors.root.message}
        </Alert>
      ) : null}

      {/* --- Email: native register --- */}
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          isInvalid={!!errors.email}
          aria-describedby={errors.email ? "email-error" : undefined}
          {...register("email")}
        />
        {errors.email ? (
          <p id="email-error" role="alert" className="text-sm text-destructive">
            {errors.email.message}
          </p>
        ) : null}
      </div>

      {/* --- Display name --- */}
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="displayName">Display name</Label>
        <Input
          id="displayName"
          isInvalid={!!errors.displayName}
          aria-describedby={
            [
              "displayName-help",
              errors.displayName ? "displayName-error" : null,
            ]
              .filter(Boolean)
              .join(" ") || undefined
          }
          {...register("displayName")}
        />
        <p id="displayName-help" className="text-sm text-muted-foreground">
          Shown on your profile and in comments.
        </p>
        {errors.displayName ? (
          <p
            id="displayName-error"
            role="alert"
            className="text-sm text-destructive"
          >
            {errors.displayName.message}
          </p>
        ) : null}
      </div>

      {/* --- Select: Controller (Radix is controlled) --- */}
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="role">Role</Label>
        <Controller
          name="role"
          control={control}
          render={({ field, fieldState }) => (
            <Select
              value={field.value}
              onValueChange={field.onChange}
            >
              <SelectTrigger
                id="role"
                ref={field.ref}
                isInvalid={!!fieldState.error}
                aria-describedby={
                  fieldState.error ? "role-error" : undefined
                }
              >
                <SelectValue placeholder="Select a role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="viewer">Viewer</SelectItem>
                <SelectItem value="editor">Editor</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
              </SelectContent>
            </Select>
          )}
        />
        {errors.role ? (
          <p id="role-error" role="alert" className="text-sm text-destructive">
            {errors.role.message}
          </p>
        ) : null}
      </div>

      {/* --- Textarea --- */}
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="bio">Bio</Label>
        <Textarea
          id="bio"
          rows={4}
          isInvalid={!!errors.bio}
          aria-describedby={errors.bio ? "bio-error" : undefined}
          {...register("bio")}
        />
        {errors.bio ? (
          <p id="bio-error" role="alert" className="text-sm text-destructive">
            {errors.bio.message}
          </p>
        ) : null}
      </div>

      {/* --- Checkbox: Controller (Radix checked API) --- */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-start gap-2">
          <Controller
            name="acceptTerms"
            control={control}
            render={({ field, fieldState }) => (
              <Checkbox
                id="acceptTerms"
                checked={field.value === true}
                onCheckedChange={(v) => field.onChange(v === true)}
                ref={field.ref}
                aria-invalid={fieldState.invalid || undefined}
                aria-describedby={
                  fieldState.error ? "acceptTerms-error" : undefined
                }
              />
            )}
          />
          <Label htmlFor="acceptTerms" className="font-normal leading-snug">
            I accept the terms of service
          </Label>
        </div>
        {errors.acceptTerms ? (
          <p
            id="acceptTerms-error"
            role="alert"
            className="text-sm text-destructive"
          >
            {errors.acceptTerms.message}
          </p>
        ) : null}
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="submit" isPending={isSubmitting} pendingLabel="Saving…">
          Save profile
        </Button>
      </div>

      {isSubmitSuccessful && !errors.root ? (
        <Alert variant="success" title="Saved">
          Your profile was updated.
        </Alert>
      ) : null}
    </form>
  );
}
```

---

## 4. When to use `register` vs `Controller`

| Control | Prefer | Why |
|---------|--------|-----|
| `Input`, `Textarea` | **`register`** | Native inputs; uncontrolled-first RHF model |
| `Select`, `Checkbox`, `Switch`, `RadioGroup` | **`Controller`** | Radix controlled APIs (`value` / `checked` / `onValueChange`) |
| Custom composite | **`Controller`** | Single source of truth for invalid state |

```tsx
// Switch example
import { Switch } from "@uds/react";

<Controller
  name="notifications"
  control={control}
  render={({ field }) => (
    <div className="flex items-center gap-2">
      <Switch
        id="notifications"
        checked={field.value}
        onCheckedChange={field.onChange}
        ref={field.ref}
      />
      <Label htmlFor="notifications">Email notifications</Label>
    </div>
  )}
/>
```

```tsx
// RadioGroup example
import { RadioGroup, RadioGroupItem, Label } from "@uds/react";

<Controller
  name="plan"
  control={control}
  render={({ field, fieldState }) => (
    <RadioGroup
      value={field.value}
      onValueChange={field.onChange}
      aria-invalid={fieldState.invalid || undefined}
      aria-describedby={fieldState.error ? "plan-error" : undefined}
    >
      <div className="flex items-center gap-2">
        <RadioGroupItem value="starter" id="plan-starter" />
        <Label htmlFor="plan-starter">Starter</Label>
      </div>
      <div className="flex items-center gap-2">
        <RadioGroupItem value="pro" id="plan-pro" />
        <Label htmlFor="plan-pro">Pro</Label>
      </div>
    </RadioGroup>
  )}
/>
```

---

## 5. `aria-describedby` checklist

| Element | Must have |
|---------|-----------|
| Control `id` | Matches `Label htmlFor` |
| Invalid | `isInvalid` / `aria-invalid={true}` on control |
| Error text | Stable `id` (`{field}-error`) |
| Helper text | Stable `id` (`{field}-description`) |
| Combined | `aria-describedby="id1 id2"` space-separated **on the control** |
| Error announcement | Prefer `role="alert"` on error paragraph (or form-level summary) |

**Do not** rely on border color alone for invalid state — `Input` already sets `aria-[invalid=true]:border-destructive`, but screen readers need the text + `aria-invalid`.

---

## 6. Submit states (mapping)

| State | UI |
|-------|-----|
| Idle | Primary `Button type="submit"` |
| Pending | `Button isPending pendingLabel="Saving…"` — disables + `aria-busy` |
| Field errors | Inline under fields; focus first invalid on submit (optional RHF focus) |
| Server/root error | `Alert variant="danger"` with icon + title + recovery copy |
| Success | Inline `Alert variant="success"` **or** toast for global chrome (not both spam) |

RHF focuses the first invalid field by default on failed submit — keep that; do not steal focus to a toast.

```tsx
// Optional: force focus management for custom layouts
useForm({
  resolver: zodResolver(schema),
  shouldFocusError: true, // default true
});
```

---

## 7. Async field validation (username / uniqueness)

Keep **schema sync rules** in Zod. Add **async** only for network checks:

```tsx
const schema = z.object({
  username: z
    .string()
    .min(3)
    .max(32)
    .regex(/^[a-z0-9_]+$/, "Use lowercase letters, numbers, or underscore"),
});

// In form:
const [usernameStatus, setUsernameStatus] = useState<
  "idle" | "checking" | "taken" | "available"
>("idle");

// Debounce in onBlur or useForm trigger + custom
```

Show availability as **text + optional Badge** (`variant="success" | "danger"`), never color-only dots. Mutation still re-checks on the server.

---

## 8. Cross-field rules

```tsx
const rangeSchema = z
  .object({
    start: z.coerce.date(),
    end: z.coerce.date(),
  })
  .refine((v) => v.end >= v.start, {
    message: "End date must be on or after start date",
    path: ["end"], // attach error to end field
  });
```

---

## 9. Server actions / shared schema

Prefer **one schema module** imported by client form and API route / Server Action:

```ts
// shared/profile-schema.ts
export const profileSchema = z.object({ /* ... */ });
export type ProfileInput = z.infer<typeof profileSchema>;
```

```ts
// app/api or server action
const parsed = profileSchema.safeParse(body);
if (!parsed.success) {
  return { ok: false as const, errors: parsed.error.flatten() };
}
```

Map `flatten().fieldErrors` back with `setError("email", { message })`.

For **progressive enhancement first** (Remix / heavy Server Actions), prefer **Conform** instead of dual RHF+action patterns — see research guide. Do not run both RHF and Conform on one form.

---

## 10. Empty / loading / error around forms

Forms sit on async surfaces too:

| Context | Pattern |
|---------|---------|
| Loading defaults | Skeleton for the form card (see [`async-states-empty-error.md`](./async-states-empty-error.md)) |
| Load failed | Error panel with retry — do not show an empty form |
| Edit not found | Empty / not-found state, not blank fields |
| Submit pending | Control-level pending, not full-page spinner |

---

## 11. Anti-patterns (banned / high debt)

| Don’t | Do |
|-------|-----|
| Placeholder-only “labels” | Visible `Label` |
| Raw `<input className="border-red-500">` | `Input isInvalid` + token styles |
| MUI/Ant form chrome beside UDS | `@uds/react` only |
| Validate every keystroke for all fields | `mode: "onSubmit"` (+ blur only where needed) |
| Silent failed submit | Root `Alert` + keep values |
| Double submit | `isPending` on Button |
| Color-only error | Text + `aria-invalid` |
| Yup + Zod dual | One schema lib |

See also: [`agents/BANNED-PATTERNS.md`](../../agents/BANNED-PATTERNS.md).

---

## 12. PR self-check (forms slice)

- [ ] Labels associated via `htmlFor` / `id`
- [ ] Errors use `aria-describedby` + `isInvalid` / `aria-invalid`
- [ ] Helper + error ids stable and unique on the page
- [ ] Fills use card surface (default UDS Input)
- [ ] Submit uses `Button isPending`
- [ ] Server re-validates with same (or compatible) schema
- [ ] No second form/visual kit
- [ ] Full UI checklist: [`agents/PR-CHECKLIST-UI.md`](../../agents/PR-CHECKLIST-UI.md)

---

## 13. Decision block (copy when choosing stack)

```text
Decision: React Hook Form + Zod + @uds/react Field pattern
Default from: agents/decisions/tech-stack.md § Forms · docs/research/top-forms-validation-2026.md
Why: Uncontrolled-first perf, shared schema, UDS chrome only
Not chosen: Formik (re-render debt), dual schema, Conform (unless PE-first app)
Debt: Low if one form lib; High if second kit or unlabeled errors
```

---

## See also

- [`async-states-empty-error.md`](./async-states-empty-error.md) — query/mutation status UI  
- [`a11y-verify.md`](./a11y-verify.md) — keyboard / axe pass for forms  
- [`add-react-component.md`](./add-react-component.md) — if promoting a shared Field into `@uds/react` later  
- [`docs/design/wcag-checklist.md`](../design/wcag-checklist.md) — 3.3.x error criteria  
