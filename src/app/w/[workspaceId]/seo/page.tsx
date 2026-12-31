"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Field } from "@/components/common/field";
import { PageHeader } from "@/components/common/page-header";
import { Pagination } from "@/components/common/pagination";
import { EmptyState, QueryBoundary } from "@/components/common/states";
import { StatusBadge } from "@/components/common/status-badge";
import { WebsiteSelect } from "@/components/common/website-select";
import { RunAuditDialog, ScoreBadge } from "@/components/audits/run-audit-dialog";
import { useWorkspaceCtx } from "@/components/layout/workspace-context";
import { useAllWebsites, useCreateSeoAudit, useSeoAudits, useWorkspaceId } from "@/lib/api/hooks";
import { fmtAgo } from "@/lib/format";

export default function SeoPage() {
  const wid = useWorkspaceId();
  const { can } = useWorkspaceCtx();
  const [page, setPage] = useState(1);
  const [website, setWebsite] = useState("all");
  const [open, setOpen] = useState(false);
  const [maxPages, setMaxPages] = useState("10");
  const [maxDepth, setMaxDepth] = useState("2");
  const query = useSeoAudits({ page, websiteId: website === "all" ? undefined : website });
  const create = useCreateSeoAudit();
  const sites = useAllWebsites();
  const siteName = (id: string) => sites.data?.find((s) => s._id === id)?.name ?? "—";
  const pagesN = Number(maxPages);
  const depthN = Number(maxDepth);
  const optionsValid = Number.isInteger(pagesN) && pagesN >= 1 && pagesN <= 50 && Number.isInteger(depthN) && depthN >= 0 && depthN <= 5;

  return (
    <>
      <PageHeader guide="seo"
        title="SEO audits"
        description="Crawl your site and find technical SEO issues."
        actions={can("member") && <Button onClick={() => setOpen(true)}>Run audit</Button>}
      />
      <WebsiteSelect allowAll value={website} onChange={(v) => { setWebsite(v); setPage(1); }} />

      <QueryBoundary
        query={query}
        isEmpty={query.data?.items.length === 0}
        empty={<EmptyState title="No SEO audits yet" description="Run your first audit to see scores and issues." action={can("member") ? <Button onClick={() => setOpen(true)}>Run audit</Button> : undefined} />}
      >
        <Card className="py-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Website</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Score</TableHead>
                <TableHead>Pages</TableHead>
                <TableHead>Issues</TableHead>
                <TableHead>Run</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {query.data?.items.map((a) => (
                <TableRow key={a._id}>
                  <TableCell><Link href={`/w/${wid}/seo/${a._id}`} className="font-medium hover:underline">{siteName(a.websiteId)}</Link></TableCell>
                  <TableCell><StatusBadge status={a.status} /></TableCell>
                  <TableCell><ScoreBadge score={a.score} /></TableCell>
                  <TableCell>{a.summary.pagesCrawled}</TableCell>
                  <TableCell className="text-muted-foreground">{a.summary.errors} critical · {a.summary.warnings} warnings · {a.summary.notices} notices</TableCell>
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
          title="Run SEO audit"
          description="We crawl up to the page limit from your home page, following internal links."
          pending={create.isPending}
          onRun={(websiteId) => {
            if (!optionsValid) return;
            create.mutate({ websiteId, maxPages: pagesN, maxDepth: depthN }, { onSuccess: () => setOpen(false) });
          }}
          extra={
            <div className="grid grid-cols-2 gap-3">
              <Field id="seo-pages" label="Max pages (1–50)" error={!optionsValid && (pagesN < 1 || pagesN > 50 || !Number.isInteger(pagesN)) ? "1–50" : undefined}>
                <Input id="seo-pages" type="number" value={maxPages} onChange={(e) => setMaxPages(e.target.value)} />
              </Field>
              <Field id="seo-depth" label="Max depth (0–5)" error={!optionsValid && (depthN < 0 || depthN > 5 || !Number.isInteger(depthN)) ? "0–5" : undefined}>
                <Input id="seo-depth" type="number" value={maxDepth} onChange={(e) => setMaxDepth(e.target.value)} />
              </Field>
            </div>
          }
        />
      )}
    </>
  );
}
