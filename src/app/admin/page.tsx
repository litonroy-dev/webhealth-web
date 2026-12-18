"use client";

import Link from "next/link";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/common/page-header";
import { ErrorState, ListSkeleton } from "@/components/common/states";
import { StatusBadge } from "@/components/common/status-badge";
import { useAdminDashboard, useIntegrations, usePlans, useQueueHealth, useSystemHealth } from "@/lib/api/admin";
import { fmtDate, titleCase } from "@/lib/format";

export default function AdminOverviewPage() {
  const dashboard = useAdminDashboard();
  const system = useSystemHealth();
  const queues = useQueueHealth();
  const integrations = useIntegrations();
  const plans = usePlans();

  if (dashboard.isPending) return <ListSkeleton rows={4} />;
  if (dashboard.isError) return <ErrorState error={dashboard.error} onRetry={() => dashboard.refetch()} />;

  const d = dashboard.data;
  return (
    <>
      <PageHeader title="Admin overview" description="Platform-wide usage and service health." />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {[
          ["Users", d.users],
          ["Workspaces", d.workspaces],
          ["Websites", d.websites],
          ["Monitors", d.monitors],
          ["Open incidents", d.openIncidents],
        ].map(([label, value]) => (
          <Card key={label as string} size="sm"><CardHeader><CardDescription>{label}</CardDescription><CardTitle className="text-3xl">{String(value)}</CardTitle></CardHeader></Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>System</CardTitle><CardDescription>Backend runtime status.</CardDescription></CardHeader>
          <CardContent className="flex flex-col gap-2 text-sm">
            {system.isPending ? <ListSkeleton rows={3} /> : system.isError ? <ErrorState error={system.error} /> : (
              <>
                <p>Status: <StatusBadge status={system.data.status === "ok" ? "up" : "down"} label={titleCase(system.data.status)} /></p>
                <p>MongoDB: <StatusBadge status={system.data.mongo} /></p>
                <p>Environment: <Badge variant="outline">{system.data.env}</Badge></p>
                <p className="text-muted-foreground">Checked {fmtDate(system.data.time)}</p>
              </>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Integrations</CardTitle><CardDescription>Configured API credentials.</CardDescription></CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {integrations.isPending ? <ListSkeleton rows={1} /> : integrations.isError ? <ErrorState error={integrations.error} /> : (
              Object.entries(integrations.data).map(([name, enabled]) => (
                <Badge key={name} variant={enabled ? "secondary" : "outline"} className={enabled ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400" : "text-muted-foreground"}>
                  {titleCase(name)}: {enabled ? "configured" : "missing"}
                </Badge>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Queues</CardTitle><CardDescription>Background job counts update every 10 seconds.</CardDescription></CardHeader>
        <CardContent className="py-0">
          {queues.isPending ? <ListSkeleton rows={3} /> : queues.isError ? <ErrorState error={queues.error} /> : (
            <Table>
              <TableHeader><TableRow><TableHead>Queue</TableHead><TableHead>Waiting</TableHead><TableHead>Active</TableHead><TableHead>Failed</TableHead><TableHead>Delayed</TableHead><TableHead>Completed</TableHead></TableRow></TableHeader>
              <TableBody>
                {queues.data.queues.map((q) => (
                  <TableRow key={q.key}>
                    <TableCell className="font-medium">{q.name}</TableCell>
                    {(q.error ? ["-", "-", "-", "-", "-"] : ["waiting", "active", "failed", "delayed", "completed"].map((k) => q.counts?.[k] ?? 0)).map((v, i) => <TableCell key={i}>{String(v)}</TableCell>)}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          {queues.data?.queues.some((q) => q.error) && <Alert className="m-4"><AlertDescription>Some queues could not be reached from the API.</AlertDescription></Alert>}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Plans</CardTitle><CardDescription>Limits returned by the API.</CardDescription></CardHeader>
        <CardContent className="py-0">
          {plans.isPending ? <ListSkeleton rows={2} /> : plans.isError ? <ErrorState error={plans.error} /> : (
            <Table>
              <TableHeader><TableRow><TableHead>Plan</TableHead><TableHead>Websites</TableHead><TableHead>Members</TableHead><TableHead>Monitors</TableHead></TableRow></TableHeader>
              <TableBody>
                {plans.data.map((p) => (
                  <TableRow key={p.key}>
                    <TableCell className="font-medium capitalize">{p.key}</TableCell>
                    <TableCell>{p.limits.maxWebsites}</TableCell>
                    <TableCell>{p.limits.maxMembers}</TableCell>
                    <TableCell>{p.limits.maxMonitors}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-2">
        <Button nativeButton={false} variant="outline" render={<Link href="/admin/users" />}>Manage users</Button>
        <Button nativeButton={false} variant="outline" render={<Link href="/admin/audit-logs" />}>View audit logs</Button>
      </div>
    </>
  );
}
