"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/common/page-header";
import { Pagination } from "@/components/common/pagination";
import { EmptyState, QueryBoundary } from "@/components/common/states";
import { StatusBadge } from "@/components/common/status-badge";
import { OptionSelect, WebsiteSelect } from "@/components/common/website-select";
import { useWorkspaceCtx } from "@/components/layout/workspace-context";
import { MonitorDialog } from "@/components/monitors/monitor-dialog";
import { useAllWebsites, useMonitors, useRunCheck, useWorkspaceId } from "@/lib/api/hooks";
import { fmtAgo } from "@/lib/format";

export function MonitorsView() {
  const wid = useWorkspaceId();
  const { can, workspace } = useWorkspaceCtx();
  const newFor = useSearchParams().get("new");
  const [creating, setCreating] = useState(!!newFor);
  const [page, setPage] = useState(1);
  const [website, setWebsite] = useState("all");
  const [status, setStatus] = useState("all");
  const query = useMonitors({
    page,
    websiteId: website === "all" ? undefined : website,
    status: status === "all" ? undefined : status,
  });
  const sites = useAllWebsites();
  const siteName = (id: string) => sites.data?.find((s) => s._id === id)?.name ?? "—";
  // The worker skips every check while monitoring is off for the website.
  const monitoringOff = (id: string) => sites.data?.find((s) => s._id === id)?.monitoringEnabled === false;
  const runCheck = useRunCheck();
  const noVerified = sites.data && !sites.data.some((s) => s.verificationStatus === "verified");

  return (
    <>
      <PageHeader guide="monitors"
        title="Monitors"
        description={`Uptime checks. Your plan allows up to ${workspace.limits.maxMonitors} monitors.`}
        actions={can("member") && <Button onClick={() => setCreating(true)}>New monitor</Button>}
      />

      <div className="flex flex-wrap gap-2">
        <WebsiteSelect allowAll value={website} onChange={(v) => { setWebsite(v); setPage(1); }} />
        <OptionSelect
          label="Status"
          value={status}
          onChange={(v) => { setStatus(v); setPage(1); }}
          options={[
            { value: "all", label: "All statuses" },
            { value: "up", label: "Up" },
            { value: "down", label: "Down" },
            { value: "unknown", label: "Unknown" },
          ]}
        />
      </div>

      <QueryBoundary
        query={query}
        isEmpty={query.data?.items.length === 0}
        empty={
          <EmptyState
            title="No monitors found"
            description={noVerified ? "Verify a website first, then create a monitor for it." : "Create a monitor to start tracking uptime."}
            action={
              noVerified ? (
                <Button nativeButton={false} render={<Link href={`/w/${wid}/websites`} />}>Go to websites</Button>
              ) : can("member") ? (
                <Button onClick={() => setCreating(true)}>New monitor</Button>
              ) : undefined
            }
          />
        }
      >
        <Card className="py-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Monitor</TableHead>
                <TableHead>Website</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Interval</TableHead>
                <TableHead>Last check</TableHead>
                {can("member") && <TableHead className="text-right">Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {query.data?.items.map((m) => (
                <TableRow key={m._id}>
                  <TableCell>
                    <Link href={`/w/${wid}/monitors/${m._id}`} className="font-medium hover:underline">{m.name}</Link>
                    <div className="max-w-64 truncate text-xs text-muted-foreground">{m.type.toUpperCase()} · {m.url}</div>
                  </TableCell>
                  <TableCell>{siteName(m.websiteId)}</TableCell>
                  <TableCell>
                    {!m.enabled ? (
                      <StatusBadge status="skipped" label="Paused" />
                    ) : monitoringOff(m.websiteId) ? (
                      <Link href={`/w/${wid}/monitors/${m._id}`}><StatusBadge status="pending" label="Monitoring off" /></Link>
                    ) : (
                      <StatusBadge status={m.status} />
                    )}
                  </TableCell>
                  <TableCell>{m.intervalMinutes} min</TableCell>
                  <TableCell className="text-muted-foreground">{fmtAgo(m.lastCheckedAt)}</TableCell>
                  {can("member") && (
                    <TableCell className="text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={!m.enabled || monitoringOff(m.websiteId) || runCheck.isPending}
                        onClick={() => runCheck.mutate(m._id)}
                      >
                        Check now
                      </Button>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
        <Pagination pagination={query.data?.pagination} onPage={setPage} />
      </QueryBoundary>

      {creating && <MonitorDialog open onOpenChange={setCreating} defaultWebsiteId={newFor ?? undefined} />}
    </>
  );
}
