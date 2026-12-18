"use client";

import { AdminTablePage, badgeCell, dateCell, textCell } from "@/components/admin/admin-table-page";

export default function AdminWorkspacesPage() {
  return (
    <AdminTablePage
      title="Workspaces"
      description="All workspaces across the platform."
      kind="workspaces"
      columns={[
        ["Name", textCell("name")],
        ["Owner", textCell("ownerId")],
        ["Plan", badgeCell("plan")],
        ["Created", dateCell("createdAt")],
      ]}
      keyOf={(r: any) => r._id}
    />
  );
}
