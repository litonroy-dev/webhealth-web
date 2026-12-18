"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Field } from "@/components/common/field";
import { EmptyState, ErrorState, ListSkeleton } from "@/components/common/states";
import { useCreateWorkspace, useWorkspaces } from "@/lib/api/hooks";
import { LAST_WORKSPACE_KEY } from "@/components/layout/workspace-shell";
import { RequireAuth } from "@/components/layout/auth-guard";

const schema = z.object({ name: z.string().trim().min(2, "At least 2 characters").max(100) });

export function WorkspacePicker() {
  return <RequireAuth render={(user) => <Inner userName={user.name} />} />;
}

function Inner({ userName }: { userName: string }) {
  const router = useRouter();
  const params = useSearchParams();
  const forcePick = params.get("pick") === "1" || params.get("new") === "1";
  const { data: workspaces, isPending, error, refetch } = useWorkspaces();
  const [open, setOpen] = useState(params.get("new") === "1");
  const create = useCreateWorkspace();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });

  // Jump straight into the last used workspace (or the only one) unless the user came here to pick.
  useEffect(() => {
    if (!workspaces || forcePick || workspaces.length === 0) return;
    const last = localStorage.getItem(LAST_WORKSPACE_KEY);
    const target = workspaces.find((w) => w._id === last) ?? (workspaces.length === 1 ? workspaces[0] : null);
    if (target) router.replace(`/w/${target._id}`);
  }, [workspaces, forcePick, router]);

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-6 pt-16">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight">Your workspaces</h1>
          <p className="text-sm text-muted-foreground">Hi {userName}, choose a workspace to continue.</p>
        </div>
        <Button onClick={() => setOpen(true)}>New workspace</Button>
      </div>

      {isPending ? (
        <ListSkeleton rows={3} />
      ) : error ? (
        <ErrorState error={error} onRetry={() => refetch()} />
      ) : workspaces.length === 0 ? (
        <EmptyState
          title="No workspaces yet"
          description="Create a workspace, or accept an invitation sent to your email."
          action={<Button onClick={() => setOpen(true)}>Create workspace</Button>}
        />
      ) : (
        <div className="grid gap-3">
          {workspaces.map((w) => (
            <Link key={w._id} href={`/w/${w._id}`} className="rounded-2xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
              <Card className="transition-colors hover:bg-muted/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    {w.name} <Badge variant="outline">{w.role}</Badge>
                  </CardTitle>
                  <CardDescription>Plan: {w.plan}</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <form
            noValidate
            onSubmit={handleSubmit((v) =>
              create.mutate(v.name, { onSuccess: (d) => router.push(`/w/${d.workspace._id}`) }),
            )}
            className="flex flex-col gap-4"
          >
            <DialogHeader>
              <DialogTitle>New workspace</DialogTitle>
              <DialogDescription>A workspace groups your websites, monitors and team.</DialogDescription>
            </DialogHeader>
            <Field id="ws-name" label="Name" error={errors.name?.message}>
              <Input id="ws-name" autoFocus aria-invalid={!!errors.name} {...register("name")} />
            </Field>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={create.isPending}>{create.isPending ? "Creating…" : "Create"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </main>
  );
}
