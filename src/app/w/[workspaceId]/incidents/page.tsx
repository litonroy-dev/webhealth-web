"use client";

import { useState } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/common/page-header";
import { Pagination } from "@/components/common/pagination";
import { EmptyState, QueryBoundary } from "@/components/common/states";
import { StatusBadge } from "@/components/common/status-badge";
import { OptionSelect, WebsiteSelect } from "@/components/common/website-select";
import { useAllWebsites, useIncidents, useWorkspaceId } from "@/lib/api/hooks";
import { fmtAgo, fmtDuration } from "@/lib/format";

export default function IncidentsPage() {
  const wid = useWorkspaceId();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("all");
  const [website, setWebsite] = useState("all");
  const query = useIncidents({
    page,
    status: status === "all" ? undefined : status,
    websiteId: website === "all" ? undefined : website,
  });
  const sites = useAllWebsites();
  const siteName = (id: string) => sites.data?.find((s) => s._id === id)?.name ?? "—";

  return (
    <>
      <PageHeader guide="incidents" title="Incidents" description="Downtime detected by your monitors." />
      <div className="flex flex-wrap gap-2">
        <OptionSelect
          label="Status"
          value={status}
          onChange={(v) => { setStatus(v); setPage(1); }}
          options={[
            { value: "all", label: "All statuses" },
            { value: "open", label: "Open" },
            { value: "investigating", label: "Investigating" },
            { value: "acknowledged", label: "Acknowledged" },
            { value: "resolved", label: "Resolved" },
          ]}
        />
        <WebsiteSelect allowAll value={website} onChange={(v) => { setWebsite(v); setPage(1); }} />
      </div>
      <QueryBoundary
        query={query}
        isEmpty={query.data?.items.length === 0}
        empty={<EmptyState title="No incidents" description="Nothing has gone down — or no filters match." />}
      >
        <Card className="py-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Incident</TableHead>
                <TableHead>Website</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Started</TableHead>
                <TableHead>Duration</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {query.data?.items.map((i) => (
                <TableRow key={i._id}>
                  <TableCell>
                    <Link href={`/w/${wid}/incidents/${i._id}`} className="font-medium hover:underline">{i.title}</Link>
                    {i.lastErrorMessage && <div className="max-w-80 truncate text-xs text-muted-foreground">{i.lastErrorMessage}</div>}
                  </TableCell>
                  <TableCell>{siteName(i.websiteId)}</TableCell>
                  <TableCell><StatusBadge status={i.status} /></TableCell>
                  <TableCell className="text-muted-foreground">{fmtAgo(i.startedAt)}</TableCell>
                  <TableCell>{i.status === "resolved" ? fmtDuration(i.durationSeconds) : "Ongoing"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
        <Pagination pagination={query.data?.pagination} onPage={setPage} />
      </QueryBoundary>
    </>
  );
}
