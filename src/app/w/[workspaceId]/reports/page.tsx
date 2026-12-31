"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Field } from "@/components/common/field";
import { PageHeader } from "@/components/common/page-header";
import { EmptyState, ErrorState } from "@/components/common/states";
import { OptionSelect, WebsiteSelect } from "@/components/common/website-select";
import { useAllWebsites, useRunReport } from "@/lib/api/hooks";
import { fmtDay } from "@/lib/format";
import { exportExcel, exportPdf, reportTable, type ReportData, type ReportKind as Kind } from "@/lib/report-export";

const KINDS: { value: Kind; label: string }[] = [
  { value: "uptime", label: "Uptime" },
  { value: "seo", label: "SEO audits" },
  { value: "performance", label: "Performance audits" },
  { value: "security", label: "Security audits" },
  { value: "incidents", label: "Incidents" },
];

function ReportResult({ kind, data }: { kind: Kind; data: ReportData }) {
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
  const { headers, rows } = reportTable(kind, data);
  if (!rows.length) return <EmptyState title="No records in this range" />;
  return (
    <Card className="py-0">
      <Table>
        <TableHeader><TableRow>{headers.map((h) => <TableHead key={h}>{h}</TableHead>)}</TableRow></TableHeader>
        <TableBody>
          {rows.map((row, i) => (
            <TableRow key={i}>{row.map((value, j) => <TableCell key={headers[j]}>{value}</TableCell>)}</TableRow>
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

  const sites = useAllWebsites();
  // What was generated, which may differ from what the form shows now.
  const shown = run.variables;
  const shownKind = shown?.kind ?? kind;
  const title = `${KINDS.find((k) => k.value === shownKind)?.label} report`;

  const exportAs = async (write: typeof exportPdf) => {
    if (!run.data || !shown) return;
    const site = sites.data?.find((s) => s._id === shown.websiteId);
    const range = shown.from || shown.to
      ? `${shown.from ? fmtDay(shown.from) : "Start"} to ${shown.to ? fmtDay(shown.to) : "today"}`
      : "All time";
    try {
      await write(reportTable(shown.kind, run.data), {
        title,
        subtitle: [site?.normalizedDomain, range].filter(Boolean).join(" | "),
        filename: `${shown.kind}-report`,
      });
    } catch {
      toast.error("Could not create the file. Please try again.");
    }
  };

  const download = () => {
    if (!run.data) return;
    const blob = new Blob([JSON.stringify(run.data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${shownKind}-report.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <PageHeader guide="reports" title="Reports" description="Summaries for a website over a date range." />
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
            <h2 className="font-heading text-lg font-semibold">{title}</h2>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={() => exportAs(exportPdf)}>Export PDF</Button>
              <Button variant="outline" size="sm" onClick={() => exportAs(exportExcel)}>Export Excel</Button>
              <Button variant="outline" size="sm" onClick={download}>Download JSON</Button>
            </div>
          </div>
          <ReportResult kind={shownKind} data={run.data} />
        </section>
      )}
    </>
  );
}
