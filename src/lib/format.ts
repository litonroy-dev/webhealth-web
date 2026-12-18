import { format, formatDistanceToNowStrict } from "date-fns";

export const fmtDate = (v?: string | Date | null) => (v ? format(new Date(v), "MMM d, yyyy HH:mm") : "—");
export const fmtDay = (v?: string | Date | null) => (v ? format(new Date(v), "MMM d, yyyy") : "—");
export const fmtAgo = (v?: string | Date | null) =>
  v ? `${formatDistanceToNowStrict(new Date(v))} ago` : "never";
export const fmtUntil = (v?: string | Date | null) =>
  v ? `in ${formatDistanceToNowStrict(new Date(v))}` : "—";

export function fmtDuration(seconds?: number | null) {
  if (seconds === undefined || seconds === null) return "—";
  if (seconds < 60) return `${seconds}s`;
  const m = Math.floor(seconds / 60);
  if (m < 60) return `${m}m ${seconds % 60}s`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ${m % 60}m`;
  return `${Math.floor(h / 24)}d ${h % 24}h`;
}

export const fmtMs = (v?: number | null) => (v === undefined || v === null ? "—" : `${Math.round(v)} ms`);
export const titleCase = (s: string) => s.replace(/[_-]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
