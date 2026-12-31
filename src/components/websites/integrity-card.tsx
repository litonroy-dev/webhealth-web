"use client";

import { useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Guide } from "@/components/common/guide";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { StatusBadge } from "@/components/common/status-badge";
import { useWorkspaceCtx } from "@/components/layout/workspace-context";
import { useAcceptIntegrity, useCheckIntegrity, useIntegrity } from "@/lib/api/hooks";
import type { Website } from "@/lib/api/types";
import { fmtAgo } from "@/lib/format";

export function IntegrityCard({ site }: { site: Website }) {
  const { can } = useWorkspaceCtx();
  const { data, isPending, error } = useIntegrity(site._id);
  const check = useCheckIntegrity(site._id);
  const accept = useAcceptIntegrity(site._id);
  const [confirming, setConfirming] = useState(false);
  const active = site.verificationStatus === "verified" && site.monitoringEnabled;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Hack detection
          {data && <StatusBadge status={data.status === "ok" ? "up" : "critical"} label={data.status === "ok" ? "No signs found" : "Check now"} />}
          <span className="ml-auto"><Guide name="hackDetection" /></span>
        </CardTitle>
        <CardDescription>
          Every 15 minutes: the home page, nameserver and mail server changes, and Google Safe Browsing. Every 6 hours: up to 10 other pages and
          cloaking. Both look for disguised scripts, hidden links and spam wording. It only sees what is public, so it cannot rule out a break-in.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3 text-sm">
        {!active && <p className="text-muted-foreground">Verify the website and enable monitoring to start.</p>}
        {error && <p className="text-destructive">{error.message}</p>}
        {!!data?.findings.length && (
          <Alert variant="destructive">
            <AlertDescription>
              <ul className="list-disc pl-4">
                {data.findings.map((f) => <li key={f.type}>{f.message}</li>)}
              </ul>
            </AlertDescription>
          </Alert>
        )}
        {active && !isPending && <p className="text-muted-foreground">{data ? `Last checked ${fmtAgo(data.checkedAt)}.` : "Not checked yet."}</p>}
        <div className="flex flex-wrap gap-2">
          {active && can("member") && (
            <Button variant="outline" disabled={check.isPending} onClick={() => check.mutate()}>Check page now</Button>
          )}
          {data?.findings.some((f) => !["safe_browsing", "cloaking"].includes(f.type)) && can("admin") && <Button onClick={() => setConfirming(true)}>These changes are mine</Button>}
        </div>
      </CardContent>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title="Accept these changes?"
        description="The page and DNS records as they are now become the trusted version. Only do this if you know who made the changes."
        confirmLabel="Accept"
        pending={accept.isPending}
        onConfirm={() => accept.mutate(undefined, { onSuccess: () => setConfirming(false) })}
      />
    </Card>
  );
}
