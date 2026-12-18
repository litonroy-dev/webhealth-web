"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RequireAuth } from "@/components/layout/auth-guard";
import { useAcceptInvitation } from "@/lib/api/hooks";

function Accept({ token, email }: { token: string; email: string }) {
  const accept = useAcceptInvitation();
  return (
    <Card className="mx-auto mt-24 w-full max-w-sm">
      <CardHeader>
        <CardTitle>{accept.isSuccess ? "You're in" : "Workspace invitation"}</CardTitle>
        <CardDescription>
          {accept.isSuccess
            ? "The invitation was accepted."
            : accept.isError
              ? accept.error.message
              : `Accept this invitation as ${email}. It must have been sent to this address.`}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        {accept.isSuccess ? (
          <Button nativeButton={false} render={<Link href={`/w/${accept.data.member.workspaceId}`} />}>Open workspace</Button>
        ) : (
          <Button onClick={() => accept.mutate(token)} disabled={accept.isPending}>
            {accept.isPending ? "Accepting…" : "Accept invitation"}
          </Button>
        )}
        <Button nativeButton={false} variant="ghost" render={<Link href="/workspaces" />}>Back to workspaces</Button>
      </CardContent>
    </Card>
  );
}

function Inner() {
  const token = useSearchParams().get("token");
  if (!token) {
    return (
      <Card className="mx-auto mt-24 w-full max-w-sm">
        <CardHeader>
          <CardTitle>Invalid invitation</CardTitle>
          <CardDescription>This link is missing its token.</CardDescription>
        </CardHeader>
      </Card>
    );
  }
  return <RequireAuth render={(user) => <Accept token={token} email={user.email} />} />;
}

export function AcceptInvitation() {
  return (
    <main className="p-4">
      <Inner />
    </main>
  );
}
