"use client";

import { AdminTablePage, badgeCell, dateCell, textCell } from "@/components/admin/admin-table-page";

export default function AdminMonitorsPage() {
  return (
    <AdminTablePage
      title="Monitors"
      description="Uptime monitors across the platform."
      kind="monitors"
      columns={[
        ["Name", textCell("name")],
        ["Website", textCell("websiteId")],
        ["Type", badgeCell("type")],
        ["Status", badgeCell("status")],
        ["Interval", (r) => `${r.intervalMinutes} min`],
        ["Last check", dateCell("lastCheckedAt")],
      ]}
      keyOf={(r: any) => r._id}
    />
  );
}
