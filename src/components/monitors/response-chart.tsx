"use client";

import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { format } from "date-fns";
import type { UptimeCheck } from "@/lib/api/types";

interface Point {
  t: number;
  ms: number | null;
  status: "up" | "down";
  code?: number;
}

function ChartTooltip({ active, payload }: { active?: boolean; payload?: { payload: Point }[] }) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload;
  return (
    <div className="rounded-xl bg-popover px-3 py-2 text-xs text-popover-foreground shadow-lg ring-1 ring-foreground/10">
      <div className="font-medium">{format(p.t, "MMM d, HH:mm:ss")}</div>
      <div>{p.ms === null ? "No response" : `${Math.round(p.ms)} ms`}</div>
      <div className="text-muted-foreground">
        {p.status === "up" ? "Up" : "Down"}
        {p.code ? ` · HTTP ${p.code}` : ""}
      </div>
    </div>
  );
}

/** Response time over the most recent checks. Single series, so no legend; down checks show as gaps. */
export function ResponseChart({ checks }: { checks: UptimeCheck[] }) {
  // API returns newest first; the chart reads oldest → newest.
  const data: Point[] = [...checks].reverse().map((c) => ({
    t: new Date(c.checkedAt).getTime(),
    ms: c.status === "up" && c.responseTime !== undefined ? c.responseTime : null,
    status: c.status,
    code: c.statusCode,
  }));
  if (data.length < 2) {
    return <p className="py-8 text-center text-sm text-muted-foreground">Not enough checks yet to draw a chart.</p>;
  }
  return (
    <div className="h-64 w-full" role="img" aria-label="Line chart of response time in milliseconds for recent checks. The table below has the same data.">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis
            dataKey="t"
            type="number"
            scale="time"
            domain={["dataMin", "dataMax"]}
            tickFormatter={(t) => format(t, "HH:mm")}
            tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            width={48}
            tickFormatter={(v) => `${v}ms`}
            tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<ChartTooltip />} cursor={{ stroke: "var(--muted-foreground)", strokeDasharray: "3 3" }} />
          <Line
            type="monotone"
            dataKey="ms"
            stroke="var(--chart-1)"
            strokeWidth={2}
            dot={{ r: 2.5, strokeWidth: 0, fill: "var(--chart-1)" }}
            activeDot={{ r: 5, stroke: "var(--background)", strokeWidth: 2 }}
            connectNulls={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
