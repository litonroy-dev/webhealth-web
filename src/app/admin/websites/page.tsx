"use client";

import { AdminTablePage, badgeCell, dateCell, textCell } from "@/components/admin/admin-table-page";

export default function AdminWebsitesPage() {
  return (
    <AdminTablePage
      title="Websites"
      description="Websites registered by all workspaces."
      kind="websites"
      columns={[
        ["Name", textCell("name")],
        ["Domain", textCell("normalizedDomain")],
        ["Workspace", textCell("workspaceId")],
        ["Verification", badgeCell("verificationStatus")],
        ["Monitoring", (r) => (r.monitoringEnabled ? "On" : "Off")],
        ["Added", dateCell("createdAt")],
      ]}
      keyOf={(r: any) => r._id}
    />
  );
}
