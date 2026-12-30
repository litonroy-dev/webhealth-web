"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/common/page-header";
import { Pagination } from "@/components/common/pagination";
import { EmptyState, QueryBoundary } from "@/components/common/states";
import { useWorkspaceCtx } from "@/components/layout/workspace-context";
import { useWorkspaceAuditLogs } from "@/lib/api/hooks";
import { fmtDate, titleCase } from "@/lib/format";

export default function AuditLogsPage() {
  const { can } = useWorkspaceCtx();
  const allowed = can("admin");
  const [page, setPage] = useState(1);
  const query = useWorkspaceAuditLogs(page, allowed);

  if (!allowed) {
    return (
      <>
        <PageHeader title="Audit logs" />
        <EmptyState title="Admins only" description="You need the admin or owner role to view the audit log." />
      </>
    );
  }

  return (
    <>
      <PageHeader title="Audit logs" description="Security-relevant actions in this workspace." />
      <QueryBoundary query={query} isEmpty={query.data?.items.length === 0} empty={<EmptyState title="No activity recorded yet" />}>
        <Card className="py-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Action</TableHead>
                <TableHead>Actor</TableHead>
                <TableHead>Target</TableHead>
                <TableHead>IP</TableHead>
                <TableHead>When</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {query.data?.items.map((l) => (
                <TableRow key={l._id}>
                  <TableCell className="font-medium">{titleCase(l.action.replace(/[._]/g, " "))}</TableCell>
                  <TableCell>{l.actorId ? l.actorId.name || l.actorId.email : <span className="text-muted-foreground">System</span>}</TableCell>
                  <TableCell className="max-w-48 truncate text-muted-foreground">
                    {[l.targetType, l.targetId].filter(Boolean).join(": ") || "-"}
                  </TableCell>
                  <TableCell className="text-muted-foreground">{l.ip ?? "-"}</TableCell>
                  <TableCell className="text-muted-foreground">{fmtDate(l.createdAt)}</TableCell>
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
