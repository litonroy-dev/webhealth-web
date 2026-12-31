"use client";

import { useState } from "react";
import Link from "next/link";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/common/page-header";
import { Pagination } from "@/components/common/pagination";
import { EmptyState, QueryBoundary } from "@/components/common/states";
import { StatusBadge } from "@/components/common/status-badge";
import { WebsiteSelect } from "@/components/common/website-select";
import { RunAuditDialog, ScoreBadge } from "@/components/audits/run-audit-dialog";
import { useWorkspaceCtx } from "@/components/layout/workspace-context";
import { useAllWebsites, useCreateSecurityAudit, useSecurityAudits, useWorkspaceId } from "@/lib/api/hooks";
import { fmtAgo } from "@/lib/format";
import { SECURITY_DISCLAIMER } from "@/lib/constants";

export default function SecurityPage() {
  const wid = useWorkspaceId();
  const { can } = useWorkspaceCtx();
  const [page, setPage] = useState(1);
  const [website, setWebsite] = useState("all");
  const [open, setOpen] = useState(false);
  const query = useSecurityAudits({ page, websiteId: website === "all" ? undefined : website });
  const create = useCreateSecurityAudit();
  const sites = useAllWebsites();
  const siteName = (id: string) => sites.data?.find((s) => s._id === id)?.name ?? "—";

  return (
    <>
      <PageHeader guide="security"
        title="Security"
        description="Header, SSL and reputation checks."
        actions={can("member") && <Button onClick={() => setOpen(true)}>Run audit</Button>}
      />
      <Alert><AlertDescription>{SECURITY_DISCLAIMER}</AlertDescription></Alert>
      <WebsiteSelect allowAll value={website} onChange={(v) => { setWebsite(v); setPage(1); }} />
      <QueryBoundary
        query={query}
        isEmpty={query.data?.items.length === 0}
        empty={<EmptyState title="No security audits yet" action={can("member") ? <Button onClick={() => setOpen(true)}>Run audit</Button> : undefined} />}
      >
        <Card className="py-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Website</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Score</TableHead>
                <TableHead>Findings</TableHead>
                <TableHead>Run</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {query.data?.items.map((a) => (
                <TableRow key={a._id}>
                  <TableCell><Link href={`/w/${wid}/security/${a._id}`} className="font-medium hover:underline">{siteName(a.websiteId)}</Link></TableCell>
                  <TableCell><StatusBadge status={a.status} /></TableCell>
                  <TableCell><ScoreBadge score={a.score} /></TableCell>
                  <TableCell className="text-muted-foreground">
                    {a.summary.critical} critical · {a.summary.high} high · {a.summary.medium} medium · {a.summary.low} low
                  </TableCell>
                  <TableCell className="text-muted-foreground">{fmtAgo(a.createdAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
        <Pagination pagination={query.data?.pagination} onPage={setPage} />
      </QueryBoundary>

      {open && (
        <RunAuditDialog
          open
          onOpenChange={setOpen}
          title="Run security audit"
          description="Checks the website's public configuration."
          pending={create.isPending}
          onRun={(websiteId) => create.mutate({ websiteId }, { onSuccess: () => setOpen(false) })}
        />
      )}
    </>
  );
}
