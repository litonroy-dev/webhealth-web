"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Field } from "@/components/common/field";
import { PageHeader } from "@/components/common/page-header";
import { EmptyState, ErrorState } from "@/components/common/states";
import { OptionSelect, WebsiteSelect } from "@/components/common/website-select";
import { useRunReport } from "@/lib/api/hooks";
import { fmtDate, titleCase } from "@/lib/format";

type Kind = "uptime" | "seo" | "performance" | "security" | "incidents";
const KINDS: { value: Kind; label: string }[] = [
  { value: "uptime", label: "Uptime" },
  { value: "seo", label: "SEO audits" },
  { value: "performance", label: "Performance audits" },
  { value: "security", label: "Security audits" },
  { value: "incidents", label: "Incidents" },
];

type Row = Record<string, unknown>;

function ReportResult({ kind, data }: { kind: Kind; data: Row }) {
  if (kind === "uptime") {
    const pct = data.uptimePercent as number | null;
    return (
      <div className="grid gap-3 sm:grid-cols-3">
        <Card size="sm"><CardHeader><CardDescription>Uptime</CardDescription><CardTitle className="text-2xl">{pct === null ? "No data" : `${pct}%`}</CardTitle></CardHeader></Card>
        <Card size="sm"><CardHeader><CardDescription>Total checks</CardDescription><CardTitle className="text-2xl">{String(data.totalChecks)}</CardTitle></CardHeader></Card>
        <Card size="sm"><CardHeader><CardDescription>Successful checks</CardDescription><CardTitle className="text-2xl">{String(data.upChecks)}</CardTitle></CardHeader></Card>
      </div>
    );
  }
  const items = (data.items as Row[]) ?? [];
  if (!items.length) return <EmptyState title="No records in this range" />;
  const cols: [string, (r: Row) => string][] =
    kind === "incidents"
      ? [["Title", (r) => String(r.title)], ["Status", (r) => titleCase(String(r.status))], ["Started", (r) => fmtDate(r.startedAt as string)], ["Resolved", (r) => fmtDate(r.resolvedAt as string)]]
      : kind === "performance"
        ? [["Date", (r) => fmtDate(r.createdAt as string)], ["Device", (r) => titleCase(String(r.strategy))], ["Status", (r) => titleCase(String(r.status))], ["Performance", (r) => String((r.scores as Row | undefined)?.performance ?? "—")]]
        : [["Date", (r) => fmtDate(r.createdAt as string)], ["Status", (r) => titleCase(String(r.status))], ["Score", (r) => String(r.score ?? "—")]];
  return (
    <Card className="py-0">
      <Table>
        <TableHeader><TableRow>{cols.map(([h]) => <TableHead key={h}>{h}</TableHead>)}</TableRow></TableHeader>
        <TableBody>
          {items.map((r, i) => (
            <TableRow key={String(r._id ?? i)}>{cols.map(([h, f]) => <TableCell key={h}>{f(r)}</TableCell>)}</TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}

export default function ReportsPage() {
  const [kind, setKind] = useState<Kind>("uptime");
  const [website, setWebsite] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [touched, setTouched] = useState(false);
  const run = useRunReport();
  const rangeInvalid = !!from && !!to && from > to;

  const download = () => {
    if (!run.data) return;
    const blob = new Blob([JSON.stringify(run.data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${kind}-report.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <PageHeader title="Reports" description="Summaries for a website over a date range." />
      <Card>
        <CardHeader><CardTitle>Generate report</CardTitle></CardHeader>
        <CardContent>
          <form
            noValidate
            className="flex flex-wrap items-end gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              setTouched(true);
              if (!website || rangeInvalid) return;
              run.mutate({ kind, websiteId: website, from: from ? new Date(from).toISOString() : undefined, to: to ? new Date(`${to}T23:59:59`).toISOString() : undefined });
            }}
          >
            <Field id="rep-kind" label="Report">
              <OptionSelect label="Report type" value={kind} onChange={(v) => setKind(v as Kind)} options={KINDS} />
            </Field>
            <Field id="rep-site" label="Website" error={touched && !website ? "Select a website" : undefined}>
              <WebsiteSelect id="rep-site" value={website} onChange={setWebsite} />
            </Field>
            <Field id="rep-from" label="From">
              <Input id="rep-from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
            </Field>
            <Field id="rep-to" label="To" error={rangeInvalid ? "Must be after From" : undefined}>
              <Input id="rep-to" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
            </Field>
            <Button type="submit" disabled={run.isPending}>{run.isPending ? "Generating…" : "Generate"}</Button>
          </form>
        </CardContent>
      </Card>

      {run.isError && <ErrorState error={run.error} />}
      {run.data && (
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg font-semibold">{KINDS.find((k) => k.value === kind)?.label} report</h2>
            <Button variant="outline" size="sm" onClick={download}>Download JSON</Button>
          </div>
          <ReportResult kind={kind} data={run.data} />
        </section>
      )}
    </>
  );
}
