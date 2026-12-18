import { Suspense } from "react";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { PageSkeleton } from "@/components/common/states";

export default function WorkspaceLayout({ children }: LayoutProps<"/w/[workspaceId]">) {
  return (
    <Suspense fallback={<div className="p-6"><PageSkeleton /></div>}>
      <WorkspaceShell>{children}</WorkspaceShell>
    </Suspense>
  );
}
