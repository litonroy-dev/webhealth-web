"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/common/page-header";
import { EmptyState, ErrorState, ListSkeleton } from "@/components/common/states";
import { StatusBadge } from "@/components/common/status-badge";
import { useWorkspaceCtx } from "@/components/layout/workspace-context";
import { useIncidents, useMonitors, useWebsiteSummary, useWorkspaceId } from "@/lib/api/hooks";
import { fmtAgo } from "@/lib/format";

function Stat({ label, value, href, note }: { label: string; value: string | number; href?: string; note?: string }) {
  const body = (
    <Card size="sm" className={href ? "transition-colors hover:bg-muted/50" : undefined}>
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle className="text-3xl">{value}</CardTitle>
        {note && <p className="text-xs text-muted-foreground">{note}</p>}
      </CardHeader>
    </Card>
  );
  return href ? <Link href={href} className="rounded-2xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">{body}</Link> : body;
}

export default function OverviewPage() {
  const wid = useWorkspaceId();
  const { workspace } = useWorkspaceCtx();
  const summary = useWebsiteSummary();
  const monitors = useMonitors({ page: 1 }, 100);
  const incidents = useIncidents({ page: 1 }, 10);

  const list = monitors.data?.items ?? [];
  const up = list.filter((m) => m.enabled && m.status === "up").length;
  const down = list.filter((m) => m.enabled && m.status === "down").length;
  const openIncidents = (incidents.data?.items ?? []).filter((i) => i.status !== "resolved");
  const noSites = summary.data?.total === 0;

  return (
    <>
      <PageHeader guide="overview" title={workspace.name} description="Health of your websites at a glance." />

      {noSites ? (
        <EmptyState
          title="Add your first website"
          description="Add a site, verify you own it, then create a monitor to start tracking uptime."
          action={<Button render={<Link href={`/w/${wid}/websites`} />}>Add website</Button>}
        />
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Websites" value={summary.data?.total ?? "–"} href={`/w/${wid}/websites`} note={summary.data ? `${summary.data.verification.verified} verified` : undefined} />
            <Stat label="Monitors up" value={monitors.data ? up : "–"} href={`/w/${wid}/monitors`} note={monitors.data ? `${list.length} total` : undefined} />
            <Stat label="Monitors down" value={monitors.data ? down : "–"} href={`/w/${wid}/monitors?status=down`} />
            <Stat label="Open incidents" value={incidents.data ? openIncidents.length : "–"} href={`/w/${wid}/incidents`} />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader><CardTitle>Active incidents</CardTitle></CardHeader>
              <CardContent className="flex flex-col gap-2">
                {incidents.isPending ? (
                  <ListSkeleton rows={3} />
                ) : incidents.isError ? (
                  <ErrorState error={incidents.error} onRetry={() => incidents.refetch()} />
                ) : openIncidents.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No active incidents. Everything looks healthy.</p>
                ) : (
                  openIncidents.map((i) => (
                    <Link key={i._id} href={`/w/${wid}/incidents/${i._id}`} className="flex items-center justify-between gap-2 rounded-xl border px-3 py-2 hover:bg-muted/50">
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{i.title}</span>
                        <span className="text-xs text-muted-foreground">Started {fmtAgo(i.startedAt)}</span>
                      </span>
                      <StatusBadge status={i.status} />
                    </Link>
                  ))
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Monitors</CardTitle></CardHeader>
              <CardContent className="flex flex-col gap-2">
                {monitors.isPending ? (
                  <ListSkeleton rows={3} />
                ) : monitors.isError ? (
                  <ErrorState error={monitors.error} onRetry={() => monitors.refetch()} />
                ) : list.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No monitors yet. Verify a website, then create one.</p>
                ) : (
                  list.slice(0, 8).map((m) => (
                    <Link key={m._id} href={`/w/${wid}/monitors/${m._id}`} className="flex items-center justify-between gap-2 rounded-xl border px-3 py-2 hover:bg-muted/50">
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{m.name}</span>
                        <span className="text-xs text-muted-foreground">Checked {fmtAgo(m.lastCheckedAt)}</span>
                      </span>
                      {m.enabled ? <StatusBadge status={m.status} /> : <StatusBadge status="skipped" label="Paused" />}
                    </Link>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </>
  );
}
