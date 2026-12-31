"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Field } from "@/components/common/field";
import { PageHeader } from "@/components/common/page-header";
import { Pagination } from "@/components/common/pagination";
import { EmptyState, QueryBoundary } from "@/components/common/states";
import { StatusBadge } from "@/components/common/status-badge";
import { OptionSelect, WebsiteSelect } from "@/components/common/website-select";
import { RunAuditDialog, ScoreBadge } from "@/components/audits/run-audit-dialog";
import { useWorkspaceCtx } from "@/components/layout/workspace-context";
import { useAllWebsites, useCreatePerformanceAudit, usePerformanceAudits, useWorkspaceId } from "@/lib/api/hooks";
import { fmtAgo, titleCase } from "@/lib/format";

export default function PerformancePage() {
  const wid = useWorkspaceId();
  const { can } = useWorkspaceCtx();
  const [page, setPage] = useState(1);
  const [website, setWebsite] = useState("all");
  const [open, setOpen] = useState(false);
  const [strategy, setStrategy] = useState("mobile");
  const query = usePerformanceAudits({ page, websiteId: website === "all" ? undefined : website });
  const create = useCreatePerformanceAudit();
  const sites = useAllWebsites();
  const siteName = (id: string) => sites.data?.find((s) => s._id === id)?.name ?? "—";

  return (
    <>
      <PageHeader guide="performance"
        title="Performance"
        description="Lighthouse scores and Core Web Vitals from PageSpeed Insights."
        actions={can("member") && <Button onClick={() => setOpen(true)}>Run audit</Button>}
      />
      <WebsiteSelect allowAll value={website} onChange={(v) => { setWebsite(v); setPage(1); }} />
      <QueryBoundary
        query={query}
        isEmpty={query.data?.items.length === 0}
        empty={<EmptyState title="No performance audits yet" action={can("member") ? <Button onClick={() => setOpen(true)}>Run audit</Button> : undefined} />}
      >
        <Card className="py-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Website</TableHead>
                <TableHead>Device</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Performance</TableHead>
                <TableHead>Accessibility</TableHead>
                <TableHead>Best practices</TableHead>
                <TableHead>SEO</TableHead>
                <TableHead>Run</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {query.data?.items.map((a) => (
                <TableRow key={a._id}>
                  <TableCell><Link href={`/w/${wid}/performance/${a._id}`} className="font-medium hover:underline">{siteName(a.websiteId)}</Link></TableCell>
                  <TableCell>{titleCase(a.strategy)}</TableCell>
                  <TableCell><StatusBadge status={a.status} /></TableCell>
                  <TableCell><ScoreBadge score={a.scores?.performance} /></TableCell>
                  <TableCell><ScoreBadge score={a.scores?.accessibility} /></TableCell>
                  <TableCell><ScoreBadge score={a.scores?.bestPractices} /></TableCell>
                  <TableCell><ScoreBadge score={a.scores?.seo} /></TableCell>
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
          title="Run performance audit"
          description="Tests the home page. Results can take up to a minute."
          pending={create.isPending}
          onRun={(websiteId) => create.mutate({ websiteId, strategy }, { onSuccess: () => setOpen(false) })}
          extra={
            <Field id="perf-strategy" label="Device">
              <OptionSelect
                label="Device"
                className="w-full"
                value={strategy}
                onChange={setStrategy}
                options={[{ value: "mobile", label: "Mobile" }, { value: "desktop", label: "Desktop" }]}
              />
            </Field>
          }
        />
      )}
    </>
  );
}
