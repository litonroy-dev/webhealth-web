"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/common/password-input";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { Field } from "@/components/common/field";
import { PageHeader } from "@/components/common/page-header";
import { useWorkspaceCtx } from "@/components/layout/workspace-context";
import { useChangePassword, useDeleteWorkspace, useUpdateWorkspace, useWorkspaceId } from "@/lib/api/hooks";
import { ApiError } from "@/lib/api/client";
import { passwordSchema } from "@/lib/validation";

const nameSchema = z.object({ name: z.string().trim().min(2, "At least 2 characters").max(100) });

function GeneralCard() {
  const wid = useWorkspaceId();
  const { workspace, can } = useWorkspaceCtx();
  const update = useUpdateWorkspace(wid);
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<z.infer<typeof nameSchema>>({ resolver: zodResolver(nameSchema), defaultValues: { name: workspace.name } });
  const lim = workspace.limits;
  return (
    <Card>
      <CardHeader>
        <CardTitle>Workspace</CardTitle>
        <CardDescription>
          Plan <Badge variant="outline" className="mx-1">{workspace.plan}</Badge> · up to {lim.maxWebsites} websites, {lim.maxMonitors} monitors, {lim.maxMembers} members.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form noValidate onSubmit={handleSubmit((v) => update.mutate({ name: v.name }))} className="flex max-w-md flex-col gap-4">
          <Field id="ws-name" label="Name" error={errors.name?.message}>
            <Input id="ws-name" disabled={!can("admin")} aria-invalid={!!errors.name} {...register("name")} />
          </Field>
          {can("admin") && (
            <div><Button type="submit" disabled={!isDirty || update.isPending}>{update.isPending ? "Saving…" : "Save"}</Button></div>
          )}
        </form>
      </CardContent>
    </Card>
  );
}

const pwSchema = z
  .object({ currentPassword: z.string().min(1, "Required"), newPassword: passwordSchema, confirm: z.string() })
  .refine((v) => v.newPassword === v.confirm, { path: ["confirm"], message: "Passwords do not match" });

function PasswordCard() {
  const change = useChangePassword();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<z.infer<typeof pwSchema>>({ resolver: zodResolver(pwSchema) });
  return (
    <Card>
      <CardHeader>
        <CardTitle>Change password</CardTitle>
        <CardDescription>Applies to your account across all workspaces.</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          noValidate
          className="flex max-w-md flex-col gap-4"
          onSubmit={handleSubmit((v) =>
            change.mutate(
              { currentPassword: v.currentPassword, newPassword: v.newPassword },
              {
                onSuccess: () => reset(),
                onError: (err) => err instanceof ApiError && err.status === 400 && setError("currentPassword", { message: err.message }),
              },
            ),
          )}
        >
          <Field id="pw-cur" label="Current password" error={errors.currentPassword?.message}>
            <PasswordInput id="pw-cur" autoComplete="current-password" {...register("currentPassword")} />
          </Field>
          <Field id="pw-new" label="New password" error={errors.newPassword?.message}>
            <PasswordInput id="pw-new" autoComplete="new-password" {...register("newPassword")} />
          </Field>
          <Field id="pw-conf" label="Confirm new password" error={errors.confirm?.message}>
            <PasswordInput id="pw-conf" autoComplete="new-password" {...register("confirm")} />
          </Field>
          <div><Button type="submit" disabled={change.isPending}>{change.isPending ? "Saving…" : "Change password"}</Button></div>
        </form>
      </CardContent>
    </Card>
  );
}

export default function SettingsPage() {
  const wid = useWorkspaceId();
  const router = useRouter();
  const { workspace, can } = useWorkspaceCtx();
  const del = useDeleteWorkspace(wid);
  const [confirm, setConfirm] = useState(false);

  return (
    <>
      <PageHeader title="Settings" />
      <GeneralCard />
      <PasswordCard />
      {can("owner") && (
        <Card>
          <CardHeader>
            <CardTitle>Danger zone</CardTitle>
            <CardDescription>Deleting a workspace removes its websites, monitors, incidents and audit history.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="destructive" onClick={() => setConfirm(true)}>Delete workspace</Button>
          </CardContent>
        </Card>
      )}
      <ConfirmDialog
        open={confirm}
        onOpenChange={setConfirm}
        title={`Delete “${workspace.name}”?`}
        description="This cannot be undone."
        confirmLabel="Delete workspace"
        destructive
        pending={del.isPending}
        onConfirm={() => del.mutate(undefined, { onSuccess: () => router.replace("/workspaces?pick=1") })}
      />
    </>
  );
}
