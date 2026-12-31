"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { CopyField } from "@/components/common/copy-field";
import { Field } from "@/components/common/field";
import { PageHeader } from "@/components/common/page-header";
import { EmptyState, QueryBoundary } from "@/components/common/states";
import { StatusBadge } from "@/components/common/status-badge";
import { OptionSelect } from "@/components/common/website-select";
import { useWorkspaceCtx } from "@/components/layout/workspace-context";
import { useChangeMemberRole, useInviteMember, useMe, useMembers, useRemoveMember, useWorkspaceId } from "@/lib/api/hooks";
import { ROLE_RANK, type Member, type Role } from "@/lib/api/types";
import { fmtDay, titleCase } from "@/lib/format";

const ASSIGNABLE = [
  { value: "admin", label: "Admin — manage members, delete" },
  { value: "member", label: "Member — create and edit" },
  { value: "viewer", label: "Viewer — read only" },
];

const schema = z.object({
  email: z.string().trim().email("Enter a valid email"),
  role: z.enum(["admin", "member", "viewer"]),
});

/** Mirrors the server rule: only the owner can grant a role as high as their own. */
const grantable = (myRole: Role) => ASSIGNABLE.filter((o) => myRole === "owner" || ROLE_RANK[o.value as Role] < ROLE_RANK[myRole]);

function InviteDialog({ onClose }: { onClose: () => void }) {
  const { role: myRole } = useWorkspaceCtx();
  const invite = useInviteMember();
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { role: "member" } });
  const link = invite.data?.inviteLink;

  if (link) {
    return (
      <Dialog open onOpenChange={(o) => !o && onClose()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Share the invitation link</DialogTitle>
            <DialogDescription>
              No email was sent. Send this link to {invite.variables?.email}; they must sign in with that address. It is valid for 7 days and shown only once.
            </DialogDescription>
          </DialogHeader>
          <CopyField label="Invitation link" value={link} />
          <DialogFooter>
            <Button type="button" onClick={onClose}>Done</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <form noValidate className="flex flex-col gap-4" onSubmit={handleSubmit((v) => invite.mutate(v, { onSuccess: (d) => d.emailSent && onClose() }))}>
          <DialogHeader>
            <DialogTitle>Invite a teammate</DialogTitle>
            <DialogDescription>They join through a link that is valid for 7 days.</DialogDescription>
          </DialogHeader>
          <Field id="inv-email" label="Email" error={errors.email?.message}>
            <Input id="inv-email" type="email" autoFocus aria-invalid={!!errors.email} {...register("email")} />
          </Field>
          <Field id="inv-role" label="Role">
            <Controller
              control={control}
              name="role"
              render={({ field }) => <OptionSelect label="Role" className="w-full" value={field.value} onChange={field.onChange} options={grantable(myRole)} />}
            />
          </Field>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={invite.isPending}>{invite.isPending ? "Sending…" : "Send invitation"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function TeamPage() {
  const wid = useWorkspaceId();
  const router = useRouter();
  const { workspace, role: myRole, can } = useWorkspaceCtx();
  const me = useMe().data;
  const members = useMembers();
  const changeRole = useChangeMemberRole();
  const remove = useRemoveMember();
  const [inviting, setInviting] = useState(false);
  const [target, setTarget] = useState<Member | null>(null);

  const isSelf = (m: Member) => !!me && m.userId === me.id;
  // Mirrors the server rule: owners manage everyone, admins only lower roles. The server is the real check.
  const canManage = (m: Member) => can("admin") && m.role !== "owner" && !isSelf(m) && (myRole === "owner" || ROLE_RANK[m.role] < ROLE_RANK[myRole]);
  const count = members.data?.length ?? 0;

  return (
    <>
      <PageHeader guide="team"
        title="Team"
        description={`${count} of ${workspace.limits.maxMembers} seats used.`}
        actions={can("admin") && <Button onClick={() => setInviting(true)} disabled={count >= workspace.limits.maxMembers}>Invite member</Button>}
      />
      <QueryBoundary
        query={members}
        isEmpty={!members.data?.length}
        empty={<EmptyState title="No members" />}
      >
        <Card className="py-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Member</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Added</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {members.data?.map((m) => (
                <TableRow key={m._id}>
                  <TableCell>
                    {m.email} {isSelf(m) && <span className="text-xs text-muted-foreground">(you)</span>}
                  </TableCell>
                  <TableCell>
                    {canManage(m) ? (
                      <OptionSelect
                        label={`Role for ${m.email}`}
                        className="w-32"
                        value={m.role}
                        onChange={(role) => role !== m.role && changeRole.mutate({ id: m._id, role })}
                        options={grantable(myRole).map((o) => ({ value: o.value, label: titleCase(o.value) }))}
                      />
                    ) : (
                      titleCase(m.role)
                    )}
                  </TableCell>
                  <TableCell><StatusBadge status={m.status} /></TableCell>
                  <TableCell className="text-muted-foreground">{fmtDay(m.createdAt)}</TableCell>
                  <TableCell className="text-right">
                    {canManage(m) && <Button variant="destructive" size="sm" onClick={() => setTarget(m)}>{m.status === "invited" ? "Revoke" : "Remove"}</Button>}
                    {isSelf(m) && m.role !== "owner" && <Button variant="outline" size="sm" onClick={() => setTarget(m)}>Leave</Button>}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </QueryBoundary>

      {inviting && <InviteDialog onClose={() => setInviting(false)} />}
      <ConfirmDialog
        open={!!target}
        onOpenChange={(o) => !o && setTarget(null)}
        title={target && isSelf(target) ? "Leave workspace?" : target?.status === "invited" ? "Revoke invitation?" : "Remove member?"}
        description={
          target && isSelf(target)
            ? "You will lose access to this workspace."
            : `${target?.email} will lose access to this workspace.`
        }
        confirmLabel={target && isSelf(target) ? "Leave" : "Remove"}
        destructive
        pending={remove.isPending}
        onConfirm={() =>
          target &&
          remove.mutate(target._id, {
            onSuccess: () => {
              const left = isSelf(target);
              setTarget(null);
              if (left) router.replace("/workspaces?pick=1");
            },
          })
        }
      />
      <span className="sr-only">{wid}</span>
    </>
  );
}
