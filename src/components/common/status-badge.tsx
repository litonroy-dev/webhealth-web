import { HugeiconsIcon } from "@hugeicons/react";
import {
  AlertCircleIcon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  Loading03Icon,
  Cancel01Icon,
  Alert02Icon,
  InformationCircleIcon,
} from "@hugeicons/core-free-icons";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { titleCase } from "@/lib/format";

type Tone = "good" | "bad" | "warn" | "info" | "muted";
type Icon = typeof AlertCircleIcon;

const TONE: Record<Tone, string> = {
  good: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
  bad: "bg-red-500/15 text-red-700 dark:text-red-400",
  warn: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
  info: "bg-sky-500/15 text-sky-700 dark:text-sky-400",
  muted: "bg-muted text-muted-foreground",
};

// State is never conveyed by color alone: every status has an icon and a text label.
const MAP: Record<string, { tone: Tone; icon: Icon }> = {
  up: { tone: "good", icon: CheckmarkCircle02Icon },
  down: { tone: "bad", icon: Cancel01Icon },
  unknown: { tone: "muted", icon: Clock01Icon },
  verified: { tone: "good", icon: CheckmarkCircle02Icon },
  pending: { tone: "warn", icon: Clock01Icon },
  failed: { tone: "bad", icon: Cancel01Icon },
  completed: { tone: "good", icon: CheckmarkCircle02Icon },
  running: { tone: "info", icon: Loading03Icon },
  queued: { tone: "muted", icon: Clock01Icon },
  open: { tone: "bad", icon: AlertCircleIcon },
  investigating: { tone: "warn", icon: AlertCircleIcon },
  acknowledged: { tone: "warn", icon: CheckmarkCircle02Icon },
  resolved: { tone: "good", icon: CheckmarkCircle02Icon },
  sent: { tone: "good", icon: CheckmarkCircle02Icon },
  skipped: { tone: "muted", icon: Clock01Icon },
  active: { tone: "good", icon: CheckmarkCircle02Icon },
  invited: { tone: "warn", icon: Clock01Icon },
  suspended: { tone: "bad", icon: Cancel01Icon },
  critical: { tone: "bad", icon: AlertCircleIcon },
  high: { tone: "bad", icon: Alert02Icon },
  warning: { tone: "warn", icon: Alert02Icon },
  medium: { tone: "warn", icon: Alert02Icon },
  low: { tone: "info", icon: InformationCircleIcon },
  notice: { tone: "info", icon: InformationCircleIcon },
  info: { tone: "info", icon: InformationCircleIcon },
};

export function StatusBadge({ status, label, className }: { status: string; label?: string; className?: string }) {
  const m = MAP[status] ?? { tone: "muted" as Tone, icon: InformationCircleIcon };
  return (
    <Badge variant="secondary" className={cn("gap-1", TONE[m.tone], className)}>
      <HugeiconsIcon
        icon={m.icon}
        strokeWidth={2}
        className={cn(status === "running" && "animate-spin")}
        aria-hidden
      />
      {label ?? titleCase(status)}
    </Badge>
  );
}

export const ENABLED_LABEL = (on: boolean) => (on ? "Enabled" : "Paused");
