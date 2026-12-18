"use client";

import { createContext, useContext } from "react";
import { ROLE_RANK, type Role, type Workspace } from "@/lib/api/types";

interface Ctx {
  workspace: Workspace;
  role: Role;
  /** True when the current user's role is at least `min`. UI hint only; the server enforces. */
  can: (min: Role) => boolean;
}

export const WorkspaceContext = createContext<Ctx | null>(null);

export function useWorkspaceCtx() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error("useWorkspaceCtx must be used inside a workspace route");
  return ctx;
}

export const makeCtx = (workspace: Workspace): Ctx => {
  const role = workspace.role ?? "viewer";
  return { workspace, role, can: (min) => ROLE_RANK[role] >= ROLE_RANK[min] };
};
