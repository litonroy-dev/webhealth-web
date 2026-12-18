"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { api } from "./client";
import type * as T from "./types";

export type AdminList = "users" | "workspaces" | "websites" | "monitors" | "incidents" | "audit-logs" | "notifications";

export const useAdminList = <R,>(kind: AdminList, page: number) =>
  useQuery({
    queryKey: ["admin", kind, page],
    queryFn: () => api.get<T.Paginated<R>>(`/admin/${kind}`, { query: { page, limit: 20 } }),
    placeholderData: keepPreviousData,
  });

export const useAdminDashboard = () =>
  useQuery({ queryKey: ["admin", "dashboard"], queryFn: () => api.get<T.AdminDashboard>("/admin/dashboard"), refetchInterval: 30_000 });
export const useQueueHealth = () =>
  useQuery({ queryKey: ["admin", "queues"], queryFn: () => api.get<T.QueueHealth>("/admin/queue-health"), refetchInterval: 10_000 });
export const useSystemHealth = () =>
  useQuery({ queryKey: ["admin", "system"], queryFn: () => api.get<T.SystemHealth>("/admin/system-health"), refetchInterval: 10_000 });
export const useIntegrations = () =>
  useQuery({ queryKey: ["admin", "integrations"], queryFn: () => api.get<T.Integrations>("/admin/integrations") });
export const usePlans = () =>
  useQuery({ queryKey: ["admin", "plans"], queryFn: async () => (await api.get<{ plans: T.PlanInfo[] }>("/admin/plans")).plans });
