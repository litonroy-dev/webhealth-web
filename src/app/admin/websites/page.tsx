"use client";

import { AdminTablePage, badgeCell, dateCell, textCell } from "@/components/admin/admin-table-page";
import { VerifyButton } from "@/components/admin/verify-button";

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
        ["Actions", (r) => <VerifyButton id={r._id} domain={r.normalizedDomain} verified={r.verificationStatus === "verified"} />],
      ]}
      keyOf={(r: any) => r._id}
    />
  );
}
