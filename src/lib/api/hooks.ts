"use client";

import { useParams } from "next/navigation";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryKey,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "./client";
import type * as T from "./types";

export function useWorkspaceId() {
  return useParams<{ workspaceId: string }>().workspaceId;
}

const ACTIVE_AUDIT = (s?: string) => s === "queued" || s === "running";
const POLL_MS = 3000;

/** Mutation that invalidates the given key prefixes on success and optionally toasts. */
function useAction<TVars, TData = unknown>(
  fn: (vars: TVars) => Promise<TData>,
  opts: { invalidate?: QueryKey[]; success?: string | ((d: TData) => string) } = {},
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: (data) => {
      for (const key of opts.invalidate ?? []) qc.invalidateQueries({ queryKey: key });
      const msg = typeof opts.success === "function" ? opts.success(data) : opts.success;
      if (msg) toast.success(msg);
    },
  });
}

/* ------------------------------- auth -------------------------------- */

export const useMe = () =>
  useQuery({
    queryKey: ["me"],
    queryFn: async () => (await api.get<{ user: T.User }>("/auth/me")).user,
    retry: false,
    staleTime: 60_000,
  });

export const useLogin = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (b: { email: string; password: string }) => api.post<{ user: T.User }>("/auth/login", b),
    onSuccess: (d) => qc.setQueryData(["me"], d.user),
  });
};
export const useRegister = () =>
  useMutation({ mutationFn: (b: { name: string; email: string; password: string }) => api.post<{ verificationEmailSent?: boolean }>("/auth/register", b) });
export const useLogout = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.post("/auth/logout"),
    onSettled: () => qc.clear(),
  });
};
export const useVerifyEmail = () => useMutation({ mutationFn: (token: string) => api.post("/auth/verify-email", { token }) });
export const useForgotPassword = () =>
  useMutation({ mutationFn: (email: string) => api.post("/auth/forgot-password", { email }) });
export const useResetPassword = () =>
  useMutation({ mutationFn: (b: { token: string; newPassword: string }) => api.post("/auth/reset-password", b) });
export const useChangePassword = () =>
  useMutation({
    mutationFn: (b: { currentPassword: string; newPassword: string }) => api.post("/auth/change-password", b),
    onSuccess: () => toast.success("Password changed"),
  });
export const useAcceptInvitation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (token: string) => api.post<{ member: T.Member }>("/workspaces/invitations/accept", { token }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["workspaces"] }),
  });
};

/* ----------------------------- workspaces ---------------------------- */

export const useWorkspaces = () =>
  useQuery({
    queryKey: ["workspaces"],
    queryFn: async () => (await api.get<{ workspaces: T.Workspace[] }>("/workspaces")).workspaces,
  });
export const useWorkspace = (id: string) =>
  useQuery({
    queryKey: ["workspaces", id],
    queryFn: async () => (await api.get<{ workspace: T.Workspace }>(`/workspaces/${id}`)).workspace,
    retry: false,
  });
export const useCreateWorkspace = () =>
  useAction((name: string) => api.post<{ workspace: T.Workspace }>("/workspaces", { name }), {
    invalidate: [["workspaces"]],
    success: "Workspace created",
  });
export const useUpdateWorkspace = (id: string) =>
  useAction((b: Record<string, unknown>) => api.patch(`/workspaces/${id}`, b), {
    invalidate: [["workspaces"]],
    success: "Workspace updated",
  });
export const useDeleteWorkspace = (id: string) =>
  useAction(() => api.delete(`/workspaces/${id}`), { invalidate: [["workspaces"]], success: "Workspace deleted" });

/* ------------------------------ members ------------------------------ */

export const useMembers = () => {
  const wid = useWorkspaceId();
  return useQuery({
    queryKey: ["members", wid],
    queryFn: async () => (await api.get<{ members: T.Member[] }>(`/workspaces/${wid}/members`)).members,
  });
};
export const useInviteMember = () => {
  const wid = useWorkspaceId();
  return useAction(
    async (b: { email: string; role: string }) => {
      return api.post<{ member: T.Member; emailSent: boolean; inviteLink?: string }>(`/workspaces/${wid}/members/invite`, b);
    },
    { invalidate: [["members", wid]], success: (d) => (d.emailSent ? "Invitation sent" : "Invitation created") },
  );
};
export const useChangeMemberRole = () => {
  const wid = useWorkspaceId();
  return useAction(
    (v: { id: string; role: string }) => api.patch(`/workspaces/${wid}/members/${v.id}`, { role: v.role }),
    { invalidate: [["members", wid]], success: "Role updated" },
  );
};
export const useRemoveMember = () => {
  const wid = useWorkspaceId();
  return useAction((id: string) => api.delete(`/workspaces/${wid}/members/${id}`), {
    invalidate: [["members", wid], ["workspaces"]],
    success: "Member removed",
  });
};

/* ------------------------------ websites ----------------------------- */

export interface WebsiteFilters {
  page: number;
  q?: string;
  verificationStatus?: string;
  monitoringEnabled?: string;
}
export const useWebsites = (f: WebsiteFilters, limit = 20) => {
  const wid = useWorkspaceId();
  return useQuery({
    queryKey: ["websites", wid, "list", f, limit],
    queryFn: () => api.get<T.Paginated<T.Website>>("/websites", { workspaceId: wid, query: { ...f, limit } }),
    placeholderData: keepPreviousData,
  });
};
/** All websites (up to 100) for selects and name lookups. */
export const useAllWebsites = () => {
  const wid = useWorkspaceId();
  return useQuery({
    queryKey: ["websites", wid, "all"],
    queryFn: async () => (await api.get<T.Paginated<T.Website>>("/websites", { workspaceId: wid, query: { limit: 100 } })).items,
  });
};
export const useWebsiteSummary = () => {
  const wid = useWorkspaceId();
  return useQuery({
    queryKey: ["websites", wid, "summary"],
    queryFn: () => api.get<T.WebsiteSummary>("/websites/summary", { workspaceId: wid }),
  });
};
export const useWebsite = (id: string) => {
  const wid = useWorkspaceId();
  return useQuery({
    queryKey: ["websites", wid, "detail", id],
    queryFn: async () => (await api.get<{ website: T.Website }>(`/websites/${id}`, { workspaceId: wid })).website,
    enabled: !!id,
  });
};
export const useCreateWebsite = () => {
  const wid = useWorkspaceId();
  return useAction(
    (b: { name: string; url: string; group?: string }) =>
      api.post<{ website: T.Website }>("/websites", b, { workspaceId: wid }),
    { invalidate: [["websites", wid]], success: "Website added" },
  );
};
export const useUpdateWebsite = (id: string) => {
  const wid = useWorkspaceId();
  return useAction((b: Record<string, unknown>) => api.patch(`/websites/${id}`, b, { workspaceId: wid }), {
    invalidate: [["websites", wid]],
    success: "Website updated",
  });
};
export const useDeleteWebsite = () => {
  const wid = useWorkspaceId();
  return useAction((id: string) => api.delete(`/websites/${id}`, { workspaceId: wid }), {
    invalidate: [["websites", wid], ["monitors", wid], ["incidents", wid]],
    success: "Website deleted",
  });
};
export const useVerifyWebsite = (id: string) => {
  const wid = useWorkspaceId();
  return useAction(
    (method: T.VerificationMethod) => api.post<{ website: T.Website }>(`/websites/${id}/verify`, { method }, { workspaceId: wid }),
    {
      invalidate: [["websites", wid]],
      success: (d) => (d.website.verificationStatus === "verified" ? "Website verified" : ""),
    },
  );
};

/* ------------------------------ monitors ----------------------------- */

export const useMonitors = (f: { page: number; websiteId?: string; status?: string; enabled?: string }, limit = 20) => {
  const wid = useWorkspaceId();
  return useQuery({
    queryKey: ["monitors", wid, "list", f, limit],
    queryFn: () => api.get<T.Paginated<T.Monitor>>("/monitors", { workspaceId: wid, query: { ...f, limit } }),
    placeholderData: keepPreviousData,
    refetchInterval: 30_000,
  });
};
export const useMonitor = (id: string) => {
  const wid = useWorkspaceId();
  return useQuery({
    queryKey: ["monitors", wid, "detail", id],
    queryFn: async () => (await api.get<{ monitor: T.Monitor }>(`/monitors/${id}`, { workspaceId: wid })).monitor,
    refetchInterval: 15_000,
  });
};
export const useMonitorHistory = (id: string, page = 1, limit = 50) => {
  const wid = useWorkspaceId();
  return useQuery({
    queryKey: ["monitors", wid, "history", id, page, limit],
    queryFn: () =>
      api.get<T.Paginated<T.UptimeCheck>>(`/monitors/${id}/history`, { workspaceId: wid, query: { page, limit } }),
    placeholderData: keepPreviousData,
    refetchInterval: 20_000,
  });
};
export const useCreateMonitor = () => {
  const wid = useWorkspaceId();
  return useAction(
    (b: Record<string, unknown>) => api.post<{ monitor: T.Monitor }>("/monitors", b, { workspaceId: wid }),
    { invalidate: [["monitors", wid]], success: "Monitor created" },
  );
};
export const useUpdateMonitor = (id: string) => {
  const wid = useWorkspaceId();
  return useAction((b: Record<string, unknown>) => api.patch(`/monitors/${id}`, b, { workspaceId: wid }), {
    invalidate: [["monitors", wid]],
    success: "Monitor updated",
  });
};
export const useDeleteMonitor = () => {
  const wid = useWorkspaceId();
  return useAction((id: string) => api.delete(`/monitors/${id}`, { workspaceId: wid }), {
    invalidate: [["monitors", wid], ["incidents", wid]],
    success: "Monitor deleted",
  });
};
export const useRunCheck = () => {
  const wid = useWorkspaceId();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.post(`/monitors/${id}/check`, {}, { workspaceId: wid }),
    onSuccess: (_d, id) => {
      toast.success("Check queued");
      // the worker needs a moment; refresh shortly after
      setTimeout(() => qc.invalidateQueries({ queryKey: ["monitors", wid] }), 4000);
      void id;
    },
  });
};

/* ----------------------------- incidents ----------------------------- */

export const useIncidents = (f: { page: number; status?: string; websiteId?: string; monitorId?: string }, limit = 20) => {
  const wid = useWorkspaceId();
  return useQuery({
    queryKey: ["incidents", wid, "list", f, limit],
    queryFn: () => api.get<T.Paginated<T.Incident>>("/incidents", { workspaceId: wid, query: { ...f, limit } }),
    placeholderData: keepPreviousData,
    refetchInterval: 30_000,
  });
};
export const useIncident = (id: string) => {
  const wid = useWorkspaceId();
  return useQuery({
    queryKey: ["incidents", wid, "detail", id],
    queryFn: async () => (await api.get<{ incident: T.Incident }>(`/incidents/${id}`, { workspaceId: wid })).incident,
  });
};
export const useIncidentTimeline = (id: string) => {
  const wid = useWorkspaceId();
  return useQuery({
    queryKey: ["incidents", wid, "timeline", id],
    queryFn: async () => (await api.get<{ events: T.IncidentEvent[] }>(`/incidents/${id}/timeline`, { workspaceId: wid })).events,
  });
};
export const useIncidentAction = (id: string) => {
  const wid = useWorkspaceId();
  return useAction(
    (a: "acknowledge" | "resolve" | "investigating") =>
      a === "investigating"
        ? api.patch(`/incidents/${id}`, { status: "investigating" }, { workspaceId: wid })
        : api.post(`/incidents/${id}/${a}`, {}, { workspaceId: wid }),
    { invalidate: [["incidents", wid]], success: "Incident updated" },
  );
};

/* ----------------------- audits (seo/perf/security) ------------------- */

function auditHooks<A extends { _id: string; status: string }>(base: "seo" | "performance" | "security", key: string) {
  const useList = (f: { page: number; websiteId?: string; status?: string }, limit = 20) => {
    const wid = useWorkspaceId();
    return useQuery({
      queryKey: [key, wid, "list", f, limit],
      queryFn: () => api.get<T.Paginated<A>>(`/${base}/audits`, { workspaceId: wid, query: { ...f, limit } }),
      placeholderData: keepPreviousData,
      refetchInterval: (q) => (q.state.data?.items.some((a) => ACTIVE_AUDIT(a.status)) ? POLL_MS : false),
    });
  };
  const useDetail = (id: string) => {
    const wid = useWorkspaceId();
    return useQuery({
      queryKey: [key, wid, "detail", id],
      queryFn: async () => (await api.get<{ audit: A }>(`/${base}/audits/${id}`, { workspaceId: wid })).audit,
      refetchInterval: (q) => (ACTIVE_AUDIT(q.state.data?.status) ? POLL_MS : false),
    });
  };
  const useCreate = () => {
    const wid = useWorkspaceId();
    return useAction(
      (b: Record<string, unknown>) => api.post<{ audit: A }>(`/${base}/audits`, b, { workspaceId: wid }),
      { invalidate: [[key, wid]], success: "Audit queued" },
    );
  };
  return { useList, useDetail, useCreate };
}

const seo = auditHooks<T.SeoAudit>("seo", "seo");
export const useSeoAudits = seo.useList;
export const useSeoAudit = seo.useDetail;
export const useCreateSeoAudit = seo.useCreate;
export const useRerunSeoAudit = () => {
  const wid = useWorkspaceId();
  return useAction((id: string) => api.post(`/seo/audits/${id}/rerun`, {}, { workspaceId: wid }), {
    invalidate: [["seo", wid]],
    success: "Audit queued",
  });
};
export const useSeoIssues = (id: string, f: { page: number; severity?: string; type?: string }, enabled = true) => {
  const wid = useWorkspaceId();
  return useQuery({
    queryKey: ["seo", wid, "issues", id, f],
    queryFn: () => api.get<T.Paginated<T.SeoIssue>>(`/seo/audits/${id}/issues`, { workspaceId: wid, query: { ...f, limit: 25 } }),
    placeholderData: keepPreviousData,
    enabled,
  });
};

const perf = auditHooks<T.PerformanceAudit>("performance", "performance");
export const usePerformanceAudits = perf.useList;
export const usePerformanceAudit = perf.useDetail;
export const useCreatePerformanceAudit = perf.useCreate;

const sec = auditHooks<T.SecurityAudit>("security", "security");
export const useSecurityAudits = sec.useList;
export const useSecurityAudit = sec.useDetail;
export const useCreateSecurityAudit = sec.useCreate;
export const useSecurityIssues = (id: string, f: { page: number; severity?: string }, enabled = true) => {
  const wid = useWorkspaceId();
  return useQuery({
    queryKey: ["security", wid, "issues", id, f],
    queryFn: () => api.get<T.Paginated<T.SecurityIssue>>(`/security/audits/${id}/issues`, { workspaceId: wid, query: { ...f, limit: 25 } }),
    placeholderData: keepPreviousData,
    enabled,
  });
};

/* ---------------------------- notifications --------------------------- */

export const useNotificationPrefs = () => {
  const wid = useWorkspaceId();
  return useQuery({
    queryKey: ["notifications", wid, "prefs"],
    queryFn: async () => (await api.get<{ preferences: T.NotificationPreferences }>("/notifications/preferences", { workspaceId: wid })).preferences,
  });
};
export const useUpdateNotificationPrefs = () => {
  const wid = useWorkspaceId();
  return useAction((b: Record<string, unknown>) => api.patch("/notifications/preferences", b, { workspaceId: wid }), {
    invalidate: [["notifications", wid, "prefs"]],
    success: "Preferences saved",
  });
};
export const useDeliveries = (page: number, enabled = true) => {
  const wid = useWorkspaceId();
  return useQuery({
    queryKey: ["notifications", wid, "deliveries", page],
    queryFn: () => api.get<T.Paginated<T.NotificationDelivery>>("/notifications/deliveries", { workspaceId: wid, query: { page, limit: 20 } }),
    placeholderData: keepPreviousData,
    enabled,
  });
};
export const useRetryDelivery = () => {
  const wid = useWorkspaceId();
  return useAction((id: string) => api.post(`/notifications/deliveries/${id}/retry`, {}, { workspaceId: wid }), {
    invalidate: [["notifications", wid, "deliveries"]],
    success: "Delivery retried",
  });
};

/* -------------------------------- AI ---------------------------------- */

export const useAiAnalyses = (page = 1) => {
  const wid = useWorkspaceId();
  return useQuery({
    queryKey: ["ai", wid, "list", page],
    queryFn: () => api.get<T.Paginated<T.AiAnalysis>>("/ai/analyses", { workspaceId: wid, query: { page, limit: 20 } }),
    placeholderData: keepPreviousData,
    refetchInterval: (q) => (q.state.data?.items.some((a) => a.status === "queued") ? POLL_MS : false),
  });
};
export const useRequestAi = () => {
  const wid = useWorkspaceId();
  return useAction(
    (v: { path: "incident-rca" | "seo-suggestions" | "chat" | "error-patterns" | "fix-verification"; body: Record<string, unknown> }) =>
      api.post<{ analysis: T.AiAnalysis }>(`/ai/${v.path}`, v.body, { workspaceId: wid }),
    { invalidate: [["ai", wid]], success: "Analysis queued" },
  );
};

/* ------------------------------- reports ------------------------------ */

export const useRunReport = () => {
  const wid = useWorkspaceId();
  return useMutation({
    mutationFn: (v: { kind: "uptime" | "seo" | "performance" | "security" | "incidents"; websiteId: string; from?: string; to?: string }) =>
      api.post<Record<string, unknown>>(`/reports/${v.kind}`, { websiteId: v.websiteId, from: v.from || undefined, to: v.to || undefined }, { workspaceId: wid }),
  });
};

/* ----------------------------- audit logs ----------------------------- */

export const useWorkspaceAuditLogs = (page: number, enabled = true) => {
  const wid = useWorkspaceId();
  return useQuery({
    queryKey: ["audit-logs", wid, page],
    queryFn: () => api.get<T.Paginated<T.WorkspaceAuditLog>>("/audit-logs", { workspaceId: wid, query: { page, limit: 20 } }),
    placeholderData: keepPreviousData,
    enabled,
  });
};

/* ---------------------------- hack detection -------------------------- */

export const useIntegrity = (websiteId: string) => {
  const wid = useWorkspaceId();
  return useQuery({
    queryKey: ["integrity", wid, websiteId],
    queryFn: async () => (await api.get<{ integrity: T.Integrity | null }>(`/integrity/${websiteId}`, { workspaceId: wid })).integrity,
    refetchInterval: 30_000,
  });
};
export const useCheckIntegrity = (websiteId: string) => {
  const wid = useWorkspaceId();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.post(`/integrity/${websiteId}/check`, {}, { workspaceId: wid }),
    onSuccess: () => {
      toast.success("Check queued");
      // the worker needs a moment; refresh shortly after
      setTimeout(() => qc.invalidateQueries({ queryKey: ["integrity", wid, websiteId] }), 5000);
    },
  });
};
export const useAcceptIntegrity = (websiteId: string) => {
  const wid = useWorkspaceId();
  return useAction(() => api.post(`/integrity/${websiteId}/accept`, {}, { workspaceId: wid }), {
    invalidate: [["integrity", wid, websiteId]],
    success: "Changes accepted",
  });
};
