"use client";

import { AdminTablePage, dateCell, textCell } from "@/components/admin/admin-table-page";

export default function AdminAuditLogsPage() {
  return (
    <AdminTablePage
      title="Audit logs"
      description="Administrative and workspace changes."
      kind="audit-logs"
      columns={[
        ["Action", textCell("action")],
        ["Actor", textCell("actorId")],
        ["Workspace", textCell("workspaceId")],
        ["Target", (r) => [r.targetType, r.targetId].filter(Boolean).join(": ") || "-"],
        ["IP", textCell("ip")],
        ["When", dateCell("createdAt")],
      ]}
      keyOf={(r: any) => r._id}
    />
  );
}
