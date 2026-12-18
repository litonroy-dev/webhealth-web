"use client";

import { use, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { PageHeader } from "@/components/common/page-header";
import { ErrorState, ListSkeleton, PageSkeleton } from "@/components/common/states";
import { StatusBadge } from "@/components/common/status-badge";
import { useWorkspaceCtx } from "@/components/layout/workspace-context";
import { useIncident, useIncidentAction, useIncidentTimeline, useRequestAi, useWorkspaceId } from "@/lib/api/hooks";
import { fmtDate, fmtDuration } from "@/lib/format";

export default function IncidentDetailPage({ params }: PageProps<"/w/[workspaceId]/incidents/[id]">) {
  const { id } = use(params);
  const wid = useWorkspaceId();
  const { can } = useWorkspaceCtx();
  const { data: incident, error, isPending, refetch } = useIncident(id);
  const timeline = useIncidentTimeline(id);
  const action = useIncidentAction(id);
  const ai = useRequestAi();
  const [confirmResolve, setConfirmResolve] = useState(false);

  if (isPending) return <PageSkeleton />;
  if (error || !incident) return <ErrorState error={error} onRetry={() => refetch()} />;
  const resolved = incident.status === "resolved";

  return (
    <>
      <PageHeader
        title={incident.title}
        description={incident.lastErrorMessage ? `Last error: ${incident.lastErrorMessage}` : undefined}
        actions={
          <>
            <StatusBadge status={incident.status} />
            {!resolved && can("member") && (
              <>
                {incident.status === "open" && (
                  <Button variant="outline" disabled={action.isPending} onClick={() => action.mutate("investigating")}>Investigate</Button>
                )}
                {incident.status !== "acknowledged" && (
                  <Button variant="outline" disabled={action.isPending} onClick={() => action.mutate("acknowledge")}>Acknowledge</Button>
                )}
              </>
            )}
            {!resolved && can("admin") && <Button onClick={() => setConfirmResolve(true)}>Resolve</Button>}
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Started", fmtDate(incident.startedAt)],
          ["Acknowledged", fmtDate(incident.acknowledgedAt)],
          ["Resolved", fmtDate(incident.resolvedAt)],
          ["Duration", resolved ? fmtDuration(incident.durationSeconds) : "Ongoing"],
        ].map(([label, value]) => (
          <Card key={label} size="sm">
            <CardHeader>
              <CardDescription>{label}</CardDescription>
              <CardTitle className="text-base">{value}</CardTitle>
            </CardHeader>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Timeline</CardTitle>
        </CardHeader>
        <CardContent>
          {timeline.isPending ? (
            <ListSkeleton rows={3} />
          ) : timeline.isError ? (
            <ErrorState error={timeline.error} onRetry={() => timeline.refetch()} />
          ) : (
            <ol className="relative flex flex-col gap-4 border-l pl-5">
              {timeline.data?.map((e) => (
                <li key={e._id} className="relative">
                  <span className="absolute -left-[1.6rem] top-1.5 size-2.5 rounded-full bg-foreground/60 ring-4 ring-card" aria-hidden />
                  <div className="text-sm font-medium capitalize">{e.type}</div>
                  <div className="text-sm text-muted-foreground">{e.message}</div>
                  <time className="text-xs text-muted-foreground" dateTime={e.at}>{fmtDate(e.at)}</time>
                </li>
              ))}
            </ol>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>AI root-cause analysis</CardTitle>
          <CardDescription>
            Generates possible causes from the recorded check data. Treat results as hypotheses, not confirmed facts.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {can("member") && (
            <Button
              variant="outline"
              disabled={ai.isPending}
              onClick={() => ai.mutate({ path: "incident-rca", body: { incidentId: id } })}
            >
              {ai.isPending ? "Queuing…" : "Analyze this incident"}
            </Button>
          )}
          <Button variant="ghost" render={<Link href={`/w/${wid}/ai`} />}>View analyses</Button>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={confirmResolve}
        onOpenChange={setConfirmResolve}
        title="Resolve incident?"
        description="Mark this incident as resolved manually. It will also resolve automatically when the monitor recovers."
        confirmLabel="Resolve"
        pending={action.isPending}
        onConfirm={() => action.mutate("resolve", { onSuccess: () => setConfirmResolve(false) })}
      />
    </>
  );
}
