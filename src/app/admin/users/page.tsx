"use client";

import { AdminTablePage, badgeCell, dateCell, textCell } from "@/components/admin/admin-table-page";

export default function AdminUsersPage() {
  return (
    <AdminTablePage
      title="Users"
      description="All accounts on the platform."
      kind="users"
      columns={[
        ["Name", textCell("name")],
        ["Email", textCell("email")],
        ["System role", badgeCell("systemRole")],
        ["Status", badgeCell("status")],
        ["Verified", (r) => (r.emailVerified ? "Yes" : "No")],
        ["Joined", dateCell("createdAt")],
        ["Last login", dateCell("lastLoginAt")],
      ]}
      keyOf={(r: any) => r._id}
    />
  );
}
