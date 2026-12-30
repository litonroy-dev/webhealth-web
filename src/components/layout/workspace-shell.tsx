"use client";

import { useEffect, useMemo, type ReactNode } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Activity01Icon,
  AiChat02Icon,
  Alert02Icon,
  Building03Icon,
  DashboardSquare01Icon,
  File01Icon,
  FileSearchIcon,
  Globe02Icon,
  Notification01Icon,
  Rocket01Icon,
  Search01Icon,
  Settings01Icon,
  Shield01Icon,
  UnfoldMoreIcon,
  UserGroupIcon,
  Add01Icon,
  Tick02Icon,
  ServerStack01Icon,
} from "@hugeicons/core-free-icons";
import { ApiError } from "@/lib/api/client";
import { useWorkspace, useWorkspaces } from "@/lib/api/hooks";
import type { User } from "@/lib/api/types";
import { RequireAuth } from "./auth-guard";
import { Shell, type NavGroup } from "./shell";
import { WorkspaceContext, makeCtx } from "./workspace-context";
import { PageSkeleton } from "@/components/common/states";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar";

export const LAST_WORKSPACE_KEY = "webhealth:last-workspace";

function Switcher({ currentId, currentName }: { currentId: string; currentName: string }) {
  const router = useRouter();
  const { data: workspaces = [] } = useWorkspaces();
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger render={<SidebarMenuButton size="lg" />}>
            <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <HugeiconsIcon icon={Building03Icon} strokeWidth={2} className="size-4" />
            </div>
            <div className="grid flex-1 text-left text-sm leading-tight">
              <span className="truncate font-medium">{currentName}</span>
              <span className="truncate text-xs text-muted-foreground">Switch workspace</span>
            </div>
            <HugeiconsIcon icon={UnfoldMoreIcon} strokeWidth={2} className="ml-auto size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-64">
            <DropdownMenuGroup>
              <DropdownMenuLabel>Workspaces</DropdownMenuLabel>
              {workspaces.map((w) => (
                <DropdownMenuItem key={w._id} onClick={() => router.push(`/w/${w._id}`)}>
                  <span className="flex-1 truncate">{w.name}</span>
                  {w._id === currentId && <HugeiconsIcon icon={Tick02Icon} strokeWidth={2} />}
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => router.push("/workspaces?new=1")}>
              <HugeiconsIcon icon={Add01Icon} strokeWidth={2} /> New workspace
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}

function Inner({ user, workspaceId, children }: { user: User; workspaceId: string; children: ReactNode }) {
  const { data: workspace, error, isPending } = useWorkspace(workspaceId);

  useEffect(() => {
    if (workspace) localStorage.setItem(LAST_WORKSPACE_KEY, workspace._id);
  }, [workspace]);

  const ctx = useMemo(() => (workspace ? makeCtx(workspace) : null), [workspace]);

  const groups: NavGroup[] = useMemo(() => {
    const base = `/w/${workspaceId}`;
    const g: NavGroup[] = [
      {
        label: "Monitor",
        items: [
          { href: base, label: "Overview", icon: DashboardSquare01Icon, exact: true },
          { href: `${base}/websites`, label: "Websites", icon: Globe02Icon },
          { href: `${base}/monitors`, label: "Monitors", icon: Activity01Icon },
          { href: `${base}/incidents`, label: "Incidents", icon: Alert02Icon },
        ],
      },
      {
        label: "Audits",
        items: [
          { href: `${base}/seo`, label: "SEO", icon: Search01Icon },
          { href: `${base}/performance`, label: "Performance", icon: Rocket01Icon },
          { href: `${base}/security`, label: "Security", icon: Shield01Icon },
          { href: `${base}/reports`, label: "Reports", icon: File01Icon },
        ],
      },
      {
        label: "Workspace",
        items: [
          { href: `${base}/ai`, label: "AI assistant", icon: AiChat02Icon },
          { href: `${base}/notifications`, label: "Notifications", icon: Notification01Icon },
          { href: `${base}/team`, label: "Team", icon: UserGroupIcon },
          { href: `${base}/settings`, label: "Settings", icon: Settings01Icon },
        ],
      },
    ];
    if (workspace?.role === "owner" || workspace?.role === "admin") {
      g[2].items.splice(3, 0, { href: `${base}/audit-logs`, label: "Audit logs", icon: FileSearchIcon });
    }
    if (user.systemRole === "super_admin") {
      g.push({ label: "Platform", items: [{ href: "/admin", label: "Admin panel", icon: ServerStack01Icon }] });
    }
    return g;
  }, [workspaceId, user.systemRole, workspace?.role]);

  if (isPending) return <div className="p-6"><PageSkeleton /></div>;
  if (error || !workspace || !ctx) {
    const notFound = error instanceof ApiError && (error.status === 404 || error.status === 400);
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-3 p-10 text-center">
        <h1 className="text-xl font-semibold">{notFound ? "Workspace not found" : "Could not load workspace"}</h1>
        <p className="text-sm text-muted-foreground">
          {notFound ? "It may not exist, or you may not be a member." : error instanceof Error ? error.message : ""}
        </p>
        <Button nativeButton={false} render={<Link href="/workspaces?pick=1" />}>Choose a workspace</Button>
      </div>
    );
  }

  return (
    <WorkspaceContext.Provider value={ctx}>
      <Shell user={user} groups={groups} header={<Switcher currentId={workspaceId} currentName={workspace.name} />}>
        {children}
      </Shell>
    </WorkspaceContext.Provider>
  );
}

export function WorkspaceShell({ children }: { children: ReactNode }) {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  return <RequireAuth render={(user) => <Inner user={user} workspaceId={workspaceId} >{children}</Inner>} />;
}
