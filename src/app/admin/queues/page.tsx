"use client";

import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/common/page-header";
import { useQueueHealth, useSystemHealth } from "@/lib/api/admin";

export default function AdminQueuesPage() {
  const system = useSystemHealth();
  const queues = useQueueHealth();
  return (
    <>
      <PageHeader title="Queues & system" description="Background workers and backend services." />
      <Card>
        <CardHeader><CardTitle>System</CardTitle><CardDescription>{system.data?.env ?? "Loading"} · {system.data?.status ?? "..."}</CardDescription></CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          MongoDB: {system.data?.mongo ?? "-"} · Checked {system.data?.time ?? "-"}
        </CardContent>
      </Card>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {queues.data?.queues.map((q) => (
          <Card key={q.key} size="sm">
            <CardHeader><CardTitle className="text-base">{q.name}</CardTitle><CardDescription>{q.key}</CardDescription></CardHeader>
            <CardContent className="text-sm">
              {q.error ? <p className="text-destructive">{q.error}</p> : (
                <ul className="flex flex-col gap-1">
                  {Object.entries(q.counts ?? {}).map(([k, v]) => <li key={k}><span className="text-muted-foreground">{k}:</span> {v}</li>)}
                </ul>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
      <Link href="/admin" className="text-sm underline">Back to overview</Link>
    </>
  );
}
