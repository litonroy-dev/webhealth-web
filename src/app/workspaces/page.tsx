import { Suspense } from "react";
import type { Metadata } from "next";
import { WorkspacePicker } from "./workspace-picker";

export const metadata: Metadata = { title: "Workspaces" };

export default function WorkspacesPage() {
  return (
    <Suspense>
      <WorkspacePicker />
    </Suspense>
  );
}
