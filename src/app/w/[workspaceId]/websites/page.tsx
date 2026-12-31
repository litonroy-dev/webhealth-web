"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Field } from "@/components/common/field";
import { PageHeader } from "@/components/common/page-header";
import { Pagination } from "@/components/common/pagination";
import { EmptyState, QueryBoundary } from "@/components/common/states";
import { StatusBadge } from "@/components/common/status-badge";
import { OptionSelect } from "@/components/common/website-select";
import { useWorkspaceCtx } from "@/components/layout/workspace-context";
import { useCreateWebsite, useWebsiteSummary, useWebsites, useWorkspaceId } from "@/lib/api/hooks";
import { ApiError } from "@/lib/api/client";
import { fmtDay } from "@/lib/format";

const schema = z.object({
  name: z.string().trim().min(1, "Required").max(100),
  url: z.string().trim().url("Enter a full URL, e.g. https://example.com").max(2048),
  group: z.string().trim().max(50).optional(),
});

function AddWebsite({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const create = useCreateWebsite();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form
          noValidate
          className="flex flex-col gap-4"
          onSubmit={handleSubmit((v) =>
            create.mutate(
              { name: v.name, url: v.url, group: v.group || undefined },
              {
                onSuccess: () => {
                  reset();
                  onOpenChange(false);
                },
                onError: (err) => {
                  if (err instanceof ApiError) {
                    for (const [path, message] of Object.entries(err.fieldErrors)) {
                      if (path === "name" || path === "url" || path === "group") setError(path, { message });
                    }
                  }
                },
              },
            ),
          )}
        >
          <DialogHeader>
            <DialogTitle>Add website</DialogTitle>
            <DialogDescription>You will verify ownership before monitoring can start.</DialogDescription>
          </DialogHeader>
          <Field id="site-name" label="Name" error={errors.name?.message}>
            <Input id="site-name" autoFocus aria-invalid={!!errors.name} {...register("name")} />
          </Field>
          <Field id="site-url" label="URL" error={errors.url?.message}>
            <Input id="site-url" type="url" placeholder="https://example.com" aria-invalid={!!errors.url} {...register("url")} />
          </Field>
          <Field id="site-group" label="Group (optional)" error={errors.group?.message}>
            <Input id="site-group" aria-invalid={!!errors.group} {...register("group")} />
          </Field>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={create.isPending}>{create.isPending ? "Adding…" : "Add website"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function WebsitesPage() {
  const wid = useWorkspaceId();
  const { workspace, can } = useWorkspaceCtx();
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [adding, setAdding] = useState(false);
  const query = useWebsites({ page, q: q || undefined, verificationStatus: status === "all" ? undefined : status });
  const summary = useWebsiteSummary();
  const limit = workspace.limits.maxWebsites;
  const atLimit = (summary.data?.total ?? 0) >= limit;

  return (
    <>
      <PageHeader guide="websites"
        title="Websites"
        description={`${summary.data?.total ?? "–"} of ${limit} websites used on the ${workspace.plan} plan.`}
        actions={
          can("member") && (
            <Button onClick={() => setAdding(true)} disabled={atLimit} title={atLimit ? "Website limit reached" : undefined}>
              Add website
            </Button>
          )
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          ["Verified", summary.data?.verification.verified],
          ["Pending verification", summary.data?.verification.pending],
          ["Monitoring enabled", summary.data?.monitored],
        ].map(([label, value]) => (
          <Card key={label as string} size="sm">
            <CardHeader>
              <CardDescription>{label}</CardDescription>
              <CardTitle className="text-2xl">{value ?? "–"}</CardTitle>
            </CardHeader>
          </Card>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        <Input
          aria-label="Search websites"
          placeholder="Search by name or domain…"
          className="w-64"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
        />
        <OptionSelect
          label="Verification status"
          value={status}
          onChange={(v) => {
            setStatus(v);
            setPage(1);
          }}
          options={[
            { value: "all", label: "All statuses" },
            { value: "verified", label: "Verified" },
            { value: "pending", label: "Pending" },
            { value: "failed", label: "Failed" },
          ]}
        />
      </div>

      <QueryBoundary
        query={query}
        isEmpty={query.data?.items.length === 0}
        empty={
          <EmptyState
            title={q || status !== "all" ? "No websites match your filters" : "No websites yet"}
            description={q || status !== "all" ? undefined : "Add your first website to start monitoring it."}
            action={!q && status === "all" && can("member") ? <Button onClick={() => setAdding(true)}>Add website</Button> : undefined}
          />
        }
      >
        <Card className="py-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Website</TableHead>
                <TableHead>Verification</TableHead>
                <TableHead>Monitoring</TableHead>
                <TableHead>Added</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {query.data?.items.map((w) => (
                <TableRow key={w._id}>
                  <TableCell>
                    <Link href={`/w/${wid}/websites/${w._id}`} className="font-medium hover:underline">{w.name}</Link>
                    <div className="text-xs text-muted-foreground">{w.normalizedDomain}</div>
                    {w.group && <Badge variant="outline" className="mt-1">{w.group}</Badge>}
                  </TableCell>
                  <TableCell><StatusBadge status={w.verificationStatus} /></TableCell>
                  <TableCell><StatusBadge status={w.monitoringEnabled ? "active" : "skipped"} label={w.monitoringEnabled ? "On" : "Off"} /></TableCell>
                  <TableCell className="text-muted-foreground">{fmtDay(w.createdAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
        <Pagination pagination={query.data?.pagination} onPage={setPage} />
      </QueryBoundary>

      <AddWebsite open={adding} onOpenChange={setAdding} />
    </>
  );
}
