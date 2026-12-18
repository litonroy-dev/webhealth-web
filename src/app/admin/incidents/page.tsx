"use client";

import { AdminTablePage, badgeCell, dateCell, textCell } from "@/components/admin/admin-table-page";

export default function AdminIncidentsPage() {
  return (
    <AdminTablePage
      title="Incidents"
      description="All incidents recorded across workspaces."
      kind="incidents"
      columns={[
        ["Title", textCell("title")],
        ["Website", textCell("websiteId")],
        ["Status", badgeCell("status")],
        ["Started", dateCell("startedAt")],
        ["Resolved", dateCell("resolvedAt")],
      ]}
      keyOf={(r: any) => r._id}
    />
  );
}
