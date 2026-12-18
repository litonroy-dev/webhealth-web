"use client";

import { use } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/common/page-header";
import { ErrorState, PageSkeleton } from "@/components/common/states";
import { StatusBadge } from "@/components/common/status-badge";
import { ScoreBadge } from "@/components/audits/run-audit-dialog";
import { usePerformanceAudit, useWebsite } from "@/lib/api/hooks";
import { fmtDate, titleCase } from "@/lib/format";

const ms = (v?: number) => (v === undefined || v === null ? "—" : v >= 1000 ? `${(v / 1000).toFixed(2)} s` : `${Math.round(v)} ms`);

export default function PerformanceAuditPage({ params }: PageProps<"/w/[workspaceId]/performance/[id]">) {
  const { id } = use(params);
  const { data: audit, error, isPending, refetch } = usePerformanceAudit(id);
  const website = useWebsite(audit?.websiteId ?? "");
  if (isPending) return <PageSkeleton />;
  if (error || !audit) return <ErrorState error={error} onRetry={() => refetch()} />;
  const active = audit.status === "queued" || audit.status === "running";
  const s = audit.scores;
  const m = audit.metrics;

  return (
    <>
      <PageHeader
        title={`Performance · ${website.data?.name ?? ""}`}
        description={`${titleCase(audit.strategy)} · ${fmtDate(audit.completedAt ?? audit.createdAt)}`}
        actions={<StatusBadge status={audit.status} />}
      />
      {active && <Alert aria-live="polite"><AlertDescription>Audit is {audit.status}. This page updates automatically.</AlertDescription></Alert>}
      {audit.status === "failed" && <Alert variant="destructive"><AlertDescription>The audit failed{audit.error ? `: ${audit.error}` : "."}</AlertDescription></Alert>}

      {audit.status === "completed" && (
        <>
          <section className="flex flex-col gap-3">
            <h2 className="font-heading text-lg font-semibold">Scores</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ["Performance", s?.performance],
                ["Accessibility", s?.accessibility],
                ["Best practices", s?.bestPractices],
                ["SEO", s?.seo],
              ].map(([l, v]) => (
                <Card key={l as string} size="sm"><CardHeader><CardDescription>{l}</CardDescription><CardTitle className="text-3xl"><ScoreBadge score={v as number | undefined} /></CardTitle></CardHeader></Card>
              ))}
            </div>
          </section>
          <section className="flex flex-col gap-3">
            <h2 className="font-heading text-lg font-semibold">Core Web Vitals &amp; metrics</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {[
                ["Largest Contentful Paint", ms(m?.lcp)],
                ["Interaction to Next Paint", ms(m?.inp)],
                ["Cumulative Layout Shift", m?.cls === undefined ? "—" : m.cls.toFixed(3)],
                ["First Contentful Paint", ms(m?.fcp)],
                ["Speed Index", ms(m?.speedIndex)],
                ["Time to First Byte", ms(m?.ttfb)],
              ].map(([l, v]) => (
                <Card key={l} size="sm"><CardHeader><CardDescription>{l}</CardDescription><CardTitle className="text-xl">{v}</CardTitle></CardHeader></Card>
              ))}
            </div>
          </section>
        </>
      )}
    </>
  );
}
