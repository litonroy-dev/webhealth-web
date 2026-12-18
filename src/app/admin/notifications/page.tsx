"use client";

import { AdminTablePage, badgeCell, dateCell, textCell } from "@/components/admin/admin-table-page";

export default function AdminNotificationsPage() {
  return (
    <AdminTablePage
      title="Notification deliveries"
      description="Email and Telegram delivery attempts."
      kind="notifications"
      columns={[
        ["Event", textCell("event")],
        ["Channel", badgeCell("channel")],
        ["Target", textCell("target")],
        ["Status", badgeCell("status")],
        ["Attempts", textCell("attempts")],
        ["Created", dateCell("createdAt")],
        ["Error", (r) => <span className="max-w-64 truncate text-muted-foreground" title={r.error}>{r.error ?? ""}</span>],
      ]}
      keyOf={(r: any) => r._id}
    />
  );
}
