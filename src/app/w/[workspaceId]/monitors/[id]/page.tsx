"use client";

import { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { PageHeader } from "@/components/common/page-header";
import { Pagination } from "@/components/common/pagination";
import { EmptyState, ErrorState, PageSkeleton, QueryBoundary } from "@/components/common/states";
import { StatusBadge } from "@/components/common/status-badge";
import { useWorkspaceCtx } from "@/components/layout/workspace-context";
import { MonitorDialog } from "@/components/monitors/monitor-dialog";
import { ResponseChart } from "@/components/monitors/response-chart";
import {
  useDeleteMonitor,
  useMonitor,
  useMonitorHistory,
  useRunCheck,
  useUpdateMonitor,
  useUpdateWebsite,
  useWebsite,
  useWorkspaceId,
} from "@/lib/api/hooks";
import { fmtAgo, fmtDate, fmtMs } from "@/lib/format";

export default function MonitorDetailPage({ params }: PageProps<"/w/[workspaceId]/monitors/[id]">) {
  const { id } = use(params);
  const wid = useWorkspaceId();
  const router = useRouter();
  const { can } = useWorkspaceCtx();
  const { data: monitor, error, isPending, refetch } = useMonitor(id);
  const website = useWebsite(monitor?.websiteId ?? "");
  const [page, setPage] = useState(1);
  const history = useMonitorHistory(id, page, 25);
  const chartData = useMonitorHistory(id, 1, 60);
  const update = useUpdateMonitor(id);
  const updateSite = useUpdateWebsite(monitor?.websiteId ?? "");
  const run = useRunCheck();
  const del = useDeleteMonitor();
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (isPending) return <PageSkeleton />;
  if (error || !monitor) return <ErrorState error={error} onRetry={() => refetch()} />;

  // The worker skips every check while monitoring is off for the website.
  const monitoringOff = website.data?.monitoringEnabled === false;
  const checks = chartData.data?.items ?? [];
  const upCount = checks.filter((c) => c.status === "up").length;
  const times = checks.filter((c) => c.responseTime !== undefined && c.status === "up").map((c) => c.responseTime!);
  const avg = times.length ? times.reduce((a, b) => a + b, 0) / times.length : undefined;

  return (
    <>
      <PageHeader
        title={monitor.name}
        description={`${monitor.type.toUpperCase()} · ${monitor.url}`}
        actions={
          <>
            {monitor.enabled ? <StatusBadge status={monitor.status} /> : <StatusBadge status="skipped" label="Paused" />}
            {can("member") && (
              <>
                <Button variant="outline" disabled={!monitor.enabled || monitoringOff || run.isPending} onClick={() => run.mutate(id)}>Check now</Button>
                <Button variant="outline" disabled={update.isPending} onClick={() => update.mutate({ enabled: !monitor.enabled })}>
                  {monitor.enabled ? "Pause" : "Resume"}
                </Button>
                <Button variant="outline" onClick={() => setEditing(true)}>Edit</Button>
              </>
            )}
            {can("admin") && <Button variant="destructive" onClick={() => setConfirmDelete(true)}>Delete</Button>}
          </>
        }
      />

      {monitoringOff && (
        <Alert variant="destructive">
          <AlertDescription className="flex flex-wrap items-center justify-between gap-2">
            <span>Monitoring is off for this website, so no checks are running.</span>
            {can("member") && (
              <Button size="sm" variant="outline" disabled={updateSite.isPending} onClick={() => updateSite.mutate({ monitoringEnabled: true })}>
                Enable monitoring
              </Button>
            )}
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Uptime (last checks)", checks.length ? `${Math.round((upCount / checks.length) * 1000) / 10}%` : "—"],
          ["Avg response", fmtMs(avg)],
          ["Last check", fmtAgo(monitor.lastCheckedAt)],
          ["Status since", monitor.lastStatusChangeAt ? fmtAgo(monitor.lastStatusChangeAt) : "—"],
        ].map(([label, value]) => (
          <Card key={label} size="sm">
            <CardHeader>
              <CardDescription>{label}</CardDescription>
              <CardTitle className="text-xl">{value}</CardTitle>
            </CardHeader>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Response time</CardTitle>
          <CardDescription>
            Website:{" "}
            {website.data ? <Link className="underline" href={`/w/${wid}/websites/${website.data._id}`}>{website.data.name}</Link> : "—"}
            {" · "}every {monitor.intervalMinutes} min · timeout {monitor.timeoutSeconds}s · {monitor.retries} retries · down after {monitor.failureThreshold} failed run(s)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponseChart checks={checks} />
        </CardContent>
      </Card>

      <section className="flex flex-col gap-3">
        <h2 className="font-heading text-lg font-semibold">Check history</h2>
        <QueryBoundary
          query={history}
          isEmpty={history.data?.items.length === 0}
          empty={<EmptyState title="No checks yet" description="Results appear after the first check runs." />}
        >
          <Card className="py-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Time</TableHead>
                  <TableHead>Result</TableHead>
                  <TableHead>HTTP</TableHead>
                  <TableHead>Response</TableHead>
                  <TableHead>Error</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.data?.items.map((c) => (
                  <TableRow key={c._id}>
                    <TableCell>{fmtDate(c.checkedAt)}</TableCell>
                    <TableCell><StatusBadge status={c.status} /></TableCell>
                    <TableCell>{c.statusCode ?? "—"}</TableCell>
                    <TableCell>{fmtMs(c.responseTime)}</TableCell>
                    <TableCell className="max-w-64 truncate text-muted-foreground">{c.errorMessage ?? ""}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
          <Pagination pagination={history.data?.pagination} onPage={setPage} />
        </QueryBoundary>
      </section>

      {editing && <MonitorDialog open onOpenChange={setEditing} monitor={monitor} />}
      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Delete monitor?"
        description="The monitor, its check history and its incidents will be permanently deleted."
        confirmLabel="Delete monitor"
        destructive
        pending={del.isPending}
        onConfirm={() => del.mutate(id, { onSuccess: () => router.replace(`/w/${wid}/monitors`) })}
      />
    </>
  );
}
