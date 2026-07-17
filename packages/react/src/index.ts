// Utilities
export { cn } from "./lib/cn";

// Theme
export { ThemeProvider, useTheme, type Theme, type ThemeProviderProps } from "./theme-provider";

// PR-07 — core
export { Button, buttonVariants, type ButtonProps } from "./ui/button";
export { Input, inputBaseClass, type InputProps } from "./ui/input";
export { Textarea, type TextareaProps } from "./ui/textarea";
export {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  type CardProps,
} from "./ui/card";
export { Label, type LabelProps } from "./ui/label";

// PR-08 — overlays & form controls
export {
  Dialog,
  DialogTrigger,
  DialogPortal,
  DialogClose,
  DialogOverlay,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
} from "./ui/dialog";
export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetPortal,
  SheetOverlay,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
  type SheetContentProps,
} from "./ui/sheet";
export {
  Popover,
  PopoverTrigger,
  PopoverAnchor,
  PopoverClose,
  PopoverContent,
} from "./ui/popover";
export {
  Select,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectLabel,
  SelectItem,
  SelectSeparator,
} from "./ui/select";
export { Checkbox, type CheckboxProps } from "./ui/checkbox";
export { Switch, type SwitchProps } from "./ui/switch";
export {
  RadioGroup,
  RadioGroupItem,
  type RadioGroupProps,
  type RadioGroupItemProps,
} from "./ui/radio-group";
export {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
} from "./ui/tooltip";
export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuGroup,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuRadioGroup,
} from "./ui/dropdown-menu";
export { Separator, type SeparatorProps } from "./ui/separator";

// PR-09 — typography & feedback
export { Heading, headingVariants, type HeadingProps } from "./ui/heading";
export { Text, textVariants, type TextProps } from "./ui/text";
export { Badge, badgeVariants, type BadgeProps } from "./ui/badge";
export { Alert, alertVariants, type AlertProps } from "./ui/alert";
export { Skeleton, type SkeletonProps } from "./ui/skeleton";
export { EmptyState, type EmptyStateProps } from "./ui/empty-state";

// Optional status icons (also via `@uds/react/icons`)
export {
  StatusDanger,
  StatusWarning,
  StatusSuccess,
  StatusNeutral,
  StatusInfo,
} from "./icons/status";
