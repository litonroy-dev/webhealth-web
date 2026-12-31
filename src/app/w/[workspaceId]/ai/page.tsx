"use client";

import { useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Field } from "@/components/common/field";
import { PageHeader } from "@/components/common/page-header";
import { Pagination } from "@/components/common/pagination";
import { EmptyState, QueryBoundary } from "@/components/common/states";
import { StatusBadge } from "@/components/common/status-badge";
import { WebsiteSelect } from "@/components/common/website-select";
import { useWorkspaceCtx } from "@/components/layout/workspace-context";
import { useAiAnalyses, useAllWebsites, useRequestAi } from "@/lib/api/hooks";
import type { AiAnalysis } from "@/lib/api/types";
import { fmtAgo, titleCase } from "@/lib/format";

function AnalysisCard({ a, siteName }: { a: AiAnalysis; siteName?: string }) {
  const r = a.response;
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex flex-wrap items-center gap-2">
          {titleCase(a.type)} {siteName && <span className="text-sm font-normal text-muted-foreground">· {siteName}</span>}
          <StatusBadge status={a.status === "completed" ? "completed" : a.status === "failed" ? "failed" : "queued"} label={a.status === "queued" ? "Analyzing…" : undefined} />
        </CardTitle>
        <CardDescription>{fmtAgo(a.createdAt)}{a.promptContext?.message ? ` · “${a.promptContext.message}”` : ""}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 text-sm">
        {a.status === "failed" && <p className="text-destructive">{a.error ?? "The analysis failed."}</p>}
        {r && (
          <>
            <div>
              <h3 className="mb-1 flex items-center gap-2 font-medium">Summary <Badge variant="outline">{titleCase(r.severity)} severity</Badge></h3>
              <p>{r.summary}</p>
            </div>
            {!!r.possibleCauses?.length && (
              <div>
                <h3 className="mb-1 font-medium">Possible causes <span className="font-normal text-muted-foreground">(unconfirmed hypotheses)</span></h3>
                <ul className="flex flex-col gap-2">
                  {r.possibleCauses.map((c, i) => (
                    <li key={i} className="rounded-xl border p-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium">{c.cause}</span>
                        <Badge variant="secondary">{Math.round(c.confidence * 100)}% confidence</Badge>
                      </div>
                      {!!c.evidence.length && (
                        <ul className="mt-1 list-disc pl-5 text-muted-foreground">
                          {c.evidence.map((e, j) => <li key={j}>{e}</li>)}
                        </ul>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {!!r.recommendations?.length && (
              <div>
                <h3 className="mb-1 font-medium">Recommendations</h3>
                <ul className="list-disc pl-5">{r.recommendations.map((x, i) => <li key={i}>{x}</li>)}</ul>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

export default function AiPage() {
  const { can } = useWorkspaceCtx();
  const [page, setPage] = useState(1);
  const [website, setWebsite] = useState("");
  const [message, setMessage] = useState("");
  const [touched, setTouched] = useState(false);
  const list = useAiAnalyses(page);
  const request = useRequestAi();
  const sites = useAllWebsites();
  const siteName = (id?: string) => sites.data?.find((s) => s._id === id)?.name;
  const msgInvalid = message.trim().length === 0 || message.length > 2000;

  return (
    <>
      <PageHeader guide="ai" title="AI assistant" description="Ask about your sites or generate analyses from your monitoring data." />
      <Alert>
        <AlertDescription>AI output can be wrong. Confirmed facts come from your checks; causes listed here are possibilities to investigate, not diagnoses.</AlertDescription>
      </Alert>

      {can("member") && (
        <>
          <Card>
            <CardHeader><CardTitle>Ask a question</CardTitle></CardHeader>
            <CardContent>
              <form
                noValidate
                className="flex flex-col gap-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  setTouched(true);
                  if (msgInvalid) return;
                  request.mutate(
                    { path: "chat", body: { message: message.trim(), ...(website ? { websiteId: website } : {}) } },
                    { onSuccess: () => { setMessage(""); setTouched(false); } },
                  );
                }}
              >
                <Field id="ai-site" label="About website (optional)">
                  <WebsiteSelect value={website} onChange={setWebsite} />
                </Field>
                <Field id="ai-msg" label="Question" error={touched && msgInvalid ? "Enter a question (up to 2000 characters)" : undefined}>
                  <Textarea id="ai-msg" rows={3} value={message} onChange={(e) => setMessage(e.target.value)} />
                </Field>
                <div><Button type="submit" disabled={request.isPending}>{request.isPending ? "Sending…" : "Ask"}</Button></div>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Run an analysis</CardTitle>
              <CardDescription>Select a website above, then choose an analysis.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              <Button variant="outline" disabled={!website || request.isPending} onClick={() => request.mutate({ path: "seo-suggestions", body: { websiteId: website } })}>SEO suggestions</Button>
              <Button variant="outline" disabled={!website || request.isPending} onClick={() => request.mutate({ path: "error-patterns", body: { websiteId: website } })}>Detect error patterns</Button>
              <Button variant="outline" disabled={!website || request.isPending} onClick={() => request.mutate({ path: "fix-verification", body: { websiteId: website } })}>Verify recent fix</Button>
            </CardContent>
          </Card>
        </>
      )}

      <section className="flex flex-col gap-3">
        <h2 className="font-heading text-lg font-semibold">History</h2>
        <QueryBoundary query={list} isEmpty={list.data?.items.length === 0} empty={<EmptyState title="No analyses yet" />}>
          <div className="flex flex-col gap-3">
            {list.data?.items.map((a) => <AnalysisCard key={a._id} a={a} siteName={siteName(a.promptContext?.websiteId)} />)}
          </div>
          <Pagination pagination={list.data?.pagination} onPage={setPage} />
        </QueryBoundary>
      </section>
    </>
  );
}
