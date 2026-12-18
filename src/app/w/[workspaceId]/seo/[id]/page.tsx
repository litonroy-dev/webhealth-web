"use client";

import { use, useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/common/page-header";
import { Pagination } from "@/components/common/pagination";
import { EmptyState, ErrorState, PageSkeleton, QueryBoundary } from "@/components/common/states";
import { StatusBadge } from "@/components/common/status-badge";
import { OptionSelect } from "@/components/common/website-select";
import { ScoreBadge } from "@/components/audits/run-audit-dialog";
import { useWorkspaceCtx } from "@/components/layout/workspace-context";
import { useRerunSeoAudit, useSeoAudit, useSeoIssues, useWebsite } from "@/lib/api/hooks";
import { fmtDate, titleCase } from "@/lib/format";

export default function SeoAuditPage({ params }: PageProps<"/w/[workspaceId]/seo/[id]">) {
  const { id } = use(params);
  const { can } = useWorkspaceCtx();
  const { data: audit, error, isPending, refetch } = useSeoAudit(id);
  const website = useWebsite(audit?.websiteId ?? "");
  const rerun = useRerunSeoAudit();
  const [page, setPage] = useState(1);
  const [severity, setSeverity] = useState("all");
  const active = audit?.status === "queued" || audit?.status === "running";
  const issues = useSeoIssues(id, { page, severity: severity === "all" ? undefined : severity }, audit?.status === "completed");

  if (isPending) return <PageSkeleton />;
  if (error || !audit) return <ErrorState error={error} onRetry={() => refetch()} />;

  return (
    <>
      <PageHeader
        title={`SEO audit · ${website.data?.name ?? ""}`}
        description={`Up to ${audit.options.maxPages} pages, depth ${audit.options.maxDepth}. Started ${fmtDate(audit.startedAt ?? audit.createdAt)}.`}
        actions={
          <>
            <StatusBadge status={audit.status} />
            {can("member") && (
              <Button variant="outline" disabled={rerun.isPending || active} onClick={() => rerun.mutate(id)}>Re-run</Button>
            )}
          </>
        }
      />

      {active && (
        <Alert aria-live="polite">
          <AlertDescription>Audit is {audit.status}. This page updates automatically.</AlertDescription>
        </Alert>
      )}
      {audit.status === "failed" && (
        <Alert variant="destructive">
          <AlertDescription>The audit failed{audit.error ? `: ${audit.error}` : "."}</AlertDescription>
        </Alert>
      )}

      {audit.status === "completed" && (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <Card size="sm"><CardHeader><CardDescription>Score</CardDescription><CardTitle className="text-2xl"><ScoreBadge score={audit.score} /></CardTitle></CardHeader></Card>
            {[
              ["Pages crawled", audit.summary.pagesCrawled],
              ["Critical", audit.summary.errors],
              ["Warnings", audit.summary.warnings],
              ["Notices", audit.summary.notices],
            ].map(([l, v]) => (
              <Card key={l} size="sm"><CardHeader><CardDescription>{l}</CardDescription><CardTitle className="text-2xl">{v}</CardTitle></CardHeader></Card>
            ))}
          </div>

          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-heading text-lg font-semibold">Issues</h2>
              <OptionSelect
                label="Severity"
                value={severity}
                onChange={(v) => { setSeverity(v); setPage(1); }}
                options={[
                  { value: "all", label: "All severities" },
                  { value: "critical", label: "Critical" },
                  { value: "warning", label: "Warning" },
                  { value: "notice", label: "Notice" },
                ]}
              />
            </div>
            <QueryBoundary
              query={issues}
              isEmpty={issues.data?.items.length === 0}
              empty={<EmptyState title="No issues" description="Nothing found for this filter." />}
            >
              <Card className="py-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Severity</TableHead>
                      <TableHead>Issue</TableHead>
                      <TableHead>Page</TableHead>
                      <TableHead>Recommendation</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {issues.data?.items.map((i) => (
                      <TableRow key={i._id}>
                        <TableCell><StatusBadge status={i.severity} /></TableCell>
                        <TableCell className="max-w-72 whitespace-normal">
                          <div className="font-medium">{titleCase(i.type)}</div>
                          <div className="text-muted-foreground">{i.message}</div>
                        </TableCell>
                        <TableCell className="max-w-56 truncate text-muted-foreground" title={i.pageUrl}>{i.pageUrl}</TableCell>
                        <TableCell className="max-w-80 whitespace-normal">{i.recommendation}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Card>
              <Pagination pagination={issues.data?.pagination} onPage={setPage} />
            </QueryBoundary>
          </section>
        </>
      )}
    </>
  );
}
