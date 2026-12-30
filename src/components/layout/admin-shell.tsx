"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { RequireAuth } from "@/components/layout/auth-guard";
import { Shell, type NavGroup } from "@/components/layout/shell";
import { PageSkeleton } from "@/components/common/states";
import { Button } from "@/components/ui/button";
import { HugeiconsIcon } from "@hugeicons/react";
import { DashboardSquare01Icon, UserMultiple02Icon, Building03Icon, Globe02Icon, Activity01Icon, Alert02Icon, FileSearchIcon, Notification01Icon, Queue01Icon, ServerStack01Icon } from "@hugeicons/core-free-icons";
import type { User } from "@/lib/api/types";

const groups = (base: string): NavGroup[] => [
  { label: "Platform", items: [
    { href: base, label: "Overview", icon: DashboardSquare01Icon, exact: true },
    { href: `${base}/users`, label: "Users", icon: UserMultiple02Icon },
    { href: `${base}/workspaces`, label: "Workspaces", icon: Building03Icon },
    { href: `${base}/websites`, label: "Websites", icon: Globe02Icon },
    { href: `${base}/monitors`, label: "Monitors", icon: Activity01Icon },
    { href: `${base}/incidents`, label: "Incidents", icon: Alert02Icon },
    { href: `${base}/audit-logs`, label: "Audit logs", icon: FileSearchIcon },
    { href: `${base}/notifications`, label: "Notifications", icon: Notification01Icon },
    { href: `${base}/queues`, label: "Queues & system", icon: Queue01Icon },
  ] },
];

function Inner({ user, children }: { user: User; children: ReactNode }) {
  const pathname = usePathname();
  if (user.systemRole !== "super_admin") {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-3 p-10 text-center">
        <h1 className="text-xl font-semibold">Admin access required</h1>
        <p className="text-sm text-muted-foreground">This area is only available to super admins.</p>
        <Button nativeButton={false} render={<Link href="/workspaces" />}>Go to workspaces</Button>
      </div>
    );
  }
  return (
    <Shell
      user={user}
      groups={groups("/admin")}
      header={<div className="flex items-center gap-2 px-2 py-1 text-sm font-semibold group-data-[collapsible=icon]:hidden"><HugeiconsIcon icon={ServerStack01Icon} strokeWidth={2} className="size-4" />Admin</div>}
    >
      {children}
    </Shell>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  return <RequireAuth render={(user) => <Inner user={user}>{children}</Inner>} />;
}
