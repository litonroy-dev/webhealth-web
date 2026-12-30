export type Role = "owner" | "admin" | "member" | "viewer";
export const ROLE_RANK: Record<Role, number> = { viewer: 1, member: 2, admin: 3, owner: 4 };

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
export interface Paginated<T> {
  items: T[];
  pagination: Pagination;
}

export interface User {
  id: string;
  name: string;
  email: string;
  systemRole?: "user" | "super_admin";
  status?: "active" | "suspended";
  emailVerified?: boolean;
  createdAt?: string;
}
/** Admin list endpoints return raw Mongo docs. */
export interface AdminUser extends Omit<User, "id"> {
  _id: string;
  lastLoginAt?: string;
}

export interface CheckSchedule {
  enabled?: boolean;
  intervalMinutes?: number;
}
export interface Workspace {
  _id: string;
  name: string;
  ownerId: string;
  plan: "free" | "starter" | "pro" | "business";
  role?: Role;
  settings?: { timezone?: string; checkSchedules?: Record<string, CheckSchedule> };
  limits: { maxWebsites: number; maxMembers: number; maxMonitors: number };
  createdAt: string;
}

export interface Member {
  _id: string;
  workspaceId: string;
  userId?: string;
  email: string;
  role: Role;
  status: "active" | "invited";
  inviteExpiresAt?: string;
  createdAt: string;
}

export type VerificationMethod = "dns" | "meta" | "file";
export interface VerificationInstructions {
  dns: { type: string; host: string; value: string };
  meta: { tag: string; placement: string };
  file: { path: string; content: string };
}
export interface Website {
  _id: string;
  workspaceId: string;
  name: string;
  url: string;
  normalizedDomain: string;
  group?: string;
  verificationStatus: "pending" | "verified" | "failed";
  verificationMethod?: VerificationMethod;
  verifiedAt?: string;
  monitoringEnabled: boolean;
  monitoringSettings?: { intervalMinutes?: number; timeoutSeconds?: number; retries?: number };
  seoSchedule?: { enabled?: boolean; intervalMinutes?: number; maxPages?: number; maxDepth?: number };
  verification?: VerificationInstructions;
  createdAt: string;
}
export interface WebsiteSummary {
  total: number;
  monitored: number;
  verification: { pending: number; verified: number; failed: number };
}

export type MonitorStatus = "unknown" | "up" | "down";
export interface Monitor {
  _id: string;
  workspaceId: string;
  websiteId: string;
  name: string;
  type: "http" | "keyword" | "api";
  url: string;
  method: "GET" | "HEAD";
  expectedStatus: { min: number; max: number };
  keyword?: { text?: string; shouldExist?: boolean };
  intervalMinutes: number;
  timeoutSeconds: number;
  retries: number;
  failureThreshold: number;
  enabled: boolean;
  status: MonitorStatus;
  consecutiveFailures: number;
  lastCheckedAt?: string;
  lastStatusChangeAt?: string;
  createdAt: string;
}
export interface UptimeCheck {
  _id: string;
  monitorId: string;
  status: "up" | "down";
  statusCode?: number;
  responseTime?: number;
  errorMessage?: string;
  attempts: number;
  checkedAt: string;
}

export type IncidentStatus = "open" | "investigating" | "acknowledged" | "resolved";
export interface Incident {
  _id: string;
  workspaceId: string;
  websiteId: string;
  monitorId: string;
  status: IncidentStatus;
  title: string;
  startedAt: string;
  acknowledgedAt?: string;
  resolvedAt?: string;
  durationSeconds?: number;
  lastErrorMessage?: string;
  createdAt: string;
}
export interface IncidentEvent {
  _id: string;
  type: "detected" | "updated" | "acknowledged" | "resolved" | "note";
  message: string;
  at: string;
}

export type AuditStatus = "queued" | "running" | "completed" | "failed";
export interface SeoAudit {
  _id: string;
  websiteId: string;
  status: AuditStatus;
  score?: number;
  summary: { pagesCrawled: number; errors: number; warnings: number; notices: number };
  options: { maxPages: number; maxDepth: number };
  startedAt?: string;
  completedAt?: string;
  error?: string;
  createdAt: string;
}
export interface SeoIssue {
  _id: string;
  type: string;
  severity: "critical" | "warning" | "notice";
  pageUrl: string;
  message: string;
  recommendation: string;
}

export interface PerformanceAudit {
  _id: string;
  websiteId: string;
  status: AuditStatus;
  strategy: "mobile" | "desktop";
  scores?: { performance?: number; accessibility?: number; bestPractices?: number; seo?: number };
  metrics?: { lcp?: number; inp?: number; cls?: number; fcp?: number; speedIndex?: number; ttfb?: number };
  error?: string;
  completedAt?: string;
  createdAt: string;
}

export type SecuritySeverity = "critical" | "high" | "medium" | "low" | "info";
export interface SecurityAudit {
  _id: string;
  websiteId: string;
  status: AuditStatus;
  score?: number;
  summary: Record<SecuritySeverity, number>;
  error?: string;
  completedAt?: string;
  createdAt: string;
}
export interface SecurityIssue {
  _id: string;
  type: string;
  severity: SecuritySeverity;
  message: string;
  recommendation: string;
}

export interface NotificationPreferences {
  emailEnabled: boolean;
  telegramEnabled: boolean;
  telegramChatId?: string | null;
  telegramBotUsername?: string;
  minSeverity: "info" | "low" | "medium" | "high" | "critical";
  cooldownMinutes: number;
  events: Record<string, boolean>;
}
export interface NotificationDelivery {
  _id: string;
  channel: "email" | "telegram";
  event: string;
  target: string;
  subject?: string;
  status: "queued" | "sent" | "failed" | "skipped";
  error?: string;
  attempts: number;
  createdAt: string;
  sentAt?: string;
}

export interface AiAnalysis {
  _id: string;
  type: "incident_rca" | "seo_suggestions" | "error_pattern" | "chat" | "fix_verification";
  status: "queued" | "completed" | "failed";
  promptContext?: { message?: string; websiteId?: string; incidentId?: string };
  response?: {
    summary: string;
    possibleCauses?: { cause: string; confidence: number; evidence: string[] }[];
    recommendations?: string[];
    severity: string;
  };
  error?: string;
  createdAt: string;
}

export interface AuditLog {
  _id: string;
  actorId?: string;
  workspaceId?: string;
  action: string;
  targetType?: string;
  targetId?: string;
  metadata?: Record<string, unknown>;
  ip?: string;
  createdAt: string;
}

export interface WorkspaceAuditLog extends Omit<AuditLog, "actorId"> {
  actorId?: { _id: string; name: string; email: string } | null;
}

/* ---- admin ---- */
export interface AdminDashboard {
  users: number;
  workspaces: number;
  websites: number;
  monitors: number;
  openIncidents: number;
}
export interface QueueHealth {
  queues: { key: string; name: string; counts?: Record<string, number>; error?: string }[];
}
export interface SystemHealth {
  status: string;
  time: string;
  mongo: "up" | "down";
  env: string;
}
export type Integrations = Record<"pagespeed" | "safeBrowsing" | "brevo" | "telegram" | "gemini", boolean>;
export interface PlanInfo {
  key: string;
  limits: { maxWebsites: number; maxMembers: number; maxMonitors: number };
}

export interface Integrity {
  status: "ok" | "alert";
  findings: { type: string; message: string }[];
  checkedAt?: string;
  baselineAt?: string;
}
