import { fmtDate, titleCase } from "@/lib/format";

export type ReportKind = "uptime" | "seo" | "performance" | "security" | "incidents";
export type ReportData = Record<string, unknown>;

export interface ReportTable {
  headers: string[];
  rows: (string | number)[][];
}

type Column = [header: string, value: (r: ReportData) => string | number];

const date = (v: unknown) => fmtDate(v as string);
const label = (v: unknown) => titleCase(String(v));
const num = (v: unknown) => (typeof v === "number" ? v : "—");

const COLUMNS: Record<ReportKind, Column[]> = {
  uptime: [
    ["Uptime %", (r) => (typeof r.uptimePercent === "number" ? r.uptimePercent : "No data")],
    ["Total checks", (r) => num(r.totalChecks)],
    ["Successful checks", (r) => num(r.upChecks)],
  ],
  incidents: [
    ["Title", (r) => String(r.title)],
    ["Status", (r) => label(r.status)],
    ["Started", (r) => date(r.startedAt)],
    ["Resolved", (r) => date(r.resolvedAt)],
  ],
  performance: [
    ["Date", (r) => date(r.createdAt)],
    ["Device", (r) => label(r.strategy)],
    ["Status", (r) => label(r.status)],
    ["Performance", (r) => num((r.scores as ReportData | undefined)?.performance)],
  ],
  seo: [
    ["Date", (r) => date(r.createdAt)],
    ["Status", (r) => label(r.status)],
    ["Score", (r) => num(r.score)],
  ],
  security: [
    ["Date", (r) => date(r.createdAt)],
    ["Status", (r) => label(r.status)],
    ["Score", (r) => num(r.score)],
  ],
};

/** One table per report, shared by the screen, the PDF and the Excel file. */
export function reportTable(kind: ReportKind, data: ReportData): ReportTable {
  // The uptime report is a single summary object; the others carry a list.
  const records = kind === "uptime" ? [data] : ((data.items as ReportData[]) ?? []);
  const columns = COLUMNS[kind];
  return {
    headers: columns.map(([header]) => header),
    rows: records.map((r) => columns.map(([, value]) => value(r))),
  };
}

export interface ExportMeta {
  title: string;
  subtitle: string;
  filename: string;
}

// The export libraries are large, so they load only when a button is pressed.
export async function exportPdf(table: ReportTable, meta: ExportMeta) {
  const [{ jsPDF }, { autoTable }] = await Promise.all([import("jspdf"), import("jspdf-autotable")]);
  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.text(meta.title, 14, 18);
  doc.setFontSize(10);
  doc.text(meta.subtitle, 14, 25);
  autoTable(doc, { startY: 30, head: [table.headers], body: table.rows });
  doc.save(`${meta.filename}.pdf`);
}

export async function exportExcel(table: ReportTable, meta: ExportMeta) {
  const { default: writeExcelFile } = await import("write-excel-file/browser");
  const header = table.headers.map((value) => ({ value, fontWeight: "bold" as const }));
  const rows = table.rows.map((row) => row.map((value) => ({ value })));
  // Wide enough for the longest entry, within reason.
  const columns = table.headers.map((h, i) => ({
    width: Math.min(60, Math.max(h.length, ...table.rows.map((r) => String(r[i]).length)) + 2),
  }));
  await writeExcelFile([header, ...rows], { columns }).toFile(`${meta.filename}.xlsx`);
}
