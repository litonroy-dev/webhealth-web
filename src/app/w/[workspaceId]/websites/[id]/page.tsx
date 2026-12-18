"use client";

import { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { CopyField } from "@/components/common/copy-field";
import { Field } from "@/components/common/field";
import { PageHeader } from "@/components/common/page-header";
import { ErrorState, PageSkeleton } from "@/components/common/states";
import { StatusBadge } from "@/components/common/status-badge";
import { useWorkspaceCtx } from "@/components/layout/workspace-context";
import {
  useDeleteWebsite,
  useMonitors,
  useUpdateWebsite,
  useVerifyWebsite,
  useWebsite,
  useWorkspaceId,
} from "@/lib/api/hooks";
import type { VerificationMethod, Website } from "@/lib/api/types";
import { fmtAgo, fmtDate } from "@/lib/format";

const int = (min: number, max: number) =>
  z.coerce.number({ message: "Enter a number" }).int("Whole numbers only").min(min, `Min ${min}`).max(max, `Max ${max}`);
const editSchema = z.object({
  name: z.string().trim().min(1, "Required").max(100),
  url: z.string().trim().url("Enter a full URL").max(2048),
  group: z.string().trim().max(50),
  intervalMinutes: int(1, 1440),
  timeoutSeconds: int(1, 60),
  retries: int(0, 5),
});
type EditValues = z.input<typeof editSchema>;

function EditDialog({ site, open, onOpenChange }: { site: Website; open: boolean; onOpenChange: (o: boolean) => void }) {
  const update = useUpdateWebsite(site._id);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EditValues, unknown, z.output<typeof editSchema>>({
    resolver: zodResolver(editSchema),
    defaultValues: {
      name: site.name,
      url: site.url,
      group: site.group ?? "",
      intervalMinutes: site.monitoringSettings?.intervalMinutes ?? 5,
      timeoutSeconds: site.monitoringSettings?.timeoutSeconds ?? 10,
      retries: site.monitoringSettings?.retries ?? 2,
    },
  });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form
          noValidate
          className="flex flex-col gap-4"
          onSubmit={handleSubmit((v) =>
            update.mutate(
              {
                name: v.name,
                url: v.url,
                group: v.group || null,
                monitoringSettings: { intervalMinutes: v.intervalMinutes, timeoutSeconds: v.timeoutSeconds, retries: v.retries },
              },
              { onSuccess: () => onOpenChange(false) },
            ),
          )}
        >
          <DialogHeader>
            <DialogTitle>Edit website</DialogTitle>
            <DialogDescription>Changing the domain requires verifying ownership again.</DialogDescription>
          </DialogHeader>
          <Field id="e-name" label="Name" error={errors.name?.message}>
            <Input id="e-name" {...register("name")} aria-invalid={!!errors.name} />
          </Field>
          <Field id="e-url" label="URL" error={errors.url?.message}>
            <Input id="e-url" type="url" {...register("url")} aria-invalid={!!errors.url} />
          </Field>
          <Field id="e-group" label="Group" error={errors.group?.message}>
            <Input id="e-group" {...register("group")} />
          </Field>
          <div className="grid grid-cols-3 gap-3">
            <Field id="e-int" label="Interval (min)" error={errors.intervalMinutes?.message}>
              <Input id="e-int" type="number" {...register("intervalMinutes")} />
            </Field>
            <Field id="e-to" label="Timeout (s)" error={errors.timeoutSeconds?.message}>
              <Input id="e-to" type="number" {...register("timeoutSeconds")} />
            </Field>
            <Field id="e-re" label="Retries" error={errors.retries?.message}>
              <Input id="e-re" type="number" {...register("retries")} />
            </Field>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={update.isPending}>{update.isPending ? "Saving…" : "Save changes"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function VerificationCard({ site, canEdit }: { site: Website; canEdit: boolean }) {
  const verify = useVerifyWebsite(site._id);
  const [method, setMethod] = useState<VerificationMethod>("dns");
  const v = site.verification;
  if (!v) return null;
  const failed = verify.data?.website.verificationStatus === "failed";

  return (
    <Card>
      <CardHeader>
        <CardTitle>Verify ownership</CardTitle>
        <CardDescription>
          Prove you control {site.normalizedDomain} with any one method, then press Verify. DNS changes can take a few minutes to propagate.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <Tabs value={method} onValueChange={(m) => setMethod(m as VerificationMethod)}>
          <TabsList>
            <TabsTrigger value="dns">DNS TXT record</TabsTrigger>
            <TabsTrigger value="meta">Meta tag</TabsTrigger>
            <TabsTrigger value="file">File upload</TabsTrigger>
          </TabsList>
          <TabsContent value="dns" className="flex flex-col gap-3 pt-3">
            <p className="text-sm text-muted-foreground">Add this TXT record at your DNS provider.</p>
            <CopyField label="Type" value={v.dns.type} />
            <CopyField label="Host" value={v.dns.host} />
            <CopyField label="Value" value={v.dns.value} />
          </TabsContent>
          <TabsContent value="meta" className="flex flex-col gap-3 pt-3">
            <p className="text-sm text-muted-foreground">Add this tag {v.meta.placement}.</p>
            <CopyField label="Meta tag" value={v.meta.tag} />
          </TabsContent>
          <TabsContent value="file" className="flex flex-col gap-3 pt-3">
            <p className="text-sm text-muted-foreground">Publish a plain-text file at this path containing exactly the value below.</p>
            <CopyField label="Path" value={v.file.path} />
            <CopyField label="File content" value={v.file.content} />
          </TabsContent>
        </Tabs>
        {failed && (
          <Alert variant="destructive">
            <AlertDescription>We could not find the verification record yet. Check it was saved correctly and try again.</AlertDescription>
          </Alert>
        )}
        {canEdit ? (
          <div>
            <Button onClick={() => verify.mutate(method)} disabled={verify.isPending}>
              {verify.isPending ? "Checking…" : "Verify now"}
            </Button>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Ask a member or admin to run verification.</p>
        )}
      </CardContent>
    </Card>
  );
}

export default function WebsiteDetailPage({ params }: PageProps<"/w/[workspaceId]/websites/[id]">) {
  const { id } = use(params);
  const wid = useWorkspaceId();
  const router = useRouter();
  const { can } = useWorkspaceCtx();
  const { data: site, error, isPending, refetch } = useWebsite(id);
  const update = useUpdateWebsite(id);
  const del = useDeleteWebsite();
  const monitors = useMonitors({ page: 1, websiteId: id }, 10);
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (isPending) return <PageSkeleton />;
  if (error || !site) return <ErrorState error={error} onRetry={() => refetch()} />;
  const verified = site.verificationStatus === "verified";

  return (
    <>
      <PageHeader
        title={site.name}
        description={site.url}
        actions={
          <>
            <StatusBadge status={site.verificationStatus} />
            {can("member") && <Button variant="outline" onClick={() => setEditing(true)}>Edit</Button>}
            {can("admin") && <Button variant="destructive" onClick={() => setConfirmDelete(true)}>Delete</Button>}
          </>
        }
      />

      {!verified && <VerificationCard site={site} canEdit={can("member")} />}

      <Card>
        <CardHeader>
          <CardTitle>Monitoring</CardTitle>
          <CardDescription>
            {verified
              ? `Checks every ${site.monitoringSettings?.intervalMinutes ?? 5} min, ${site.monitoringSettings?.retries ?? 2} retries, ${site.monitoringSettings?.timeoutSeconds ?? 10}s timeout.`
              : "Verify ownership to enable monitoring."}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <label className="flex items-center gap-3 text-sm">
            <Switch
              checked={site.monitoringEnabled}
              disabled={!verified || !can("member") || update.isPending}
              onCheckedChange={(on) => update.mutate({ monitoringEnabled: on })}
              aria-label="Monitoring enabled"
            />
            Monitoring {site.monitoringEnabled ? "enabled" : "disabled"}
          </label>
          <dl className="grid gap-2 text-sm sm:grid-cols-2">
            <div><dt className="text-muted-foreground">Verified</dt><dd>{verified ? fmtDate(site.verifiedAt) : "Not verified"}</dd></div>
            <div><dt className="text-muted-foreground">Added</dt><dd>{fmtAgo(site.createdAt)}</dd></div>
            {site.verificationMethod && <div><dt className="text-muted-foreground">Method</dt><dd className="uppercase">{site.verificationMethod}</dd></div>}
            {site.group && <div><dt className="text-muted-foreground">Group</dt><dd>{site.group}</dd></div>}
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Monitors</CardTitle>
          <CardDescription>Uptime monitors checking this website.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          {monitors.data?.items.length ? (
            monitors.data.items.map((m) => (
              <Link key={m._id} href={`/w/${wid}/monitors/${m._id}`} className="flex items-center justify-between rounded-xl border px-3 py-2 hover:bg-muted/50">
                <span className="font-medium">{m.name}</span>
                <StatusBadge status={m.enabled ? m.status : "skipped"} label={m.enabled ? undefined : "Paused"} />
              </Link>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">No monitors yet.</p>
          )}
          {can("member") && verified && (
            <div className="pt-2"><Button variant="outline" render={<Link href={`/w/${wid}/monitors?new=${id}`} />}>Add monitor</Button></div>
          )}
        </CardContent>
      </Card>

      {editing && <EditDialog site={site} open onOpenChange={setEditing} />}
      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Delete website?"
        description="This permanently deletes the website with its monitors, incidents and audit history."
        confirmLabel="Delete website"
        destructive
        pending={del.isPending}
        onConfirm={() => del.mutate(id, { onSuccess: () => router.replace(`/w/${wid}/websites`) })}
      />
    </>
  );
}
