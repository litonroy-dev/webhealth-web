"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ApiError } from "@/lib/api/client";
import { useMe } from "@/lib/api/hooks";
import { PageSkeleton } from "@/components/common/states";

/** Entry point: send signed-in users to their workspaces and everyone else to login. */
export default function Home() {
  const router = useRouter();
  const { data: user, error } = useMe();

  useEffect(() => {
    if (user) router.replace("/workspaces");
    else if (error instanceof ApiError && error.status === 401) router.replace("/login");
  }, [user, error, router]);

  return (
    <main className="mx-auto w-full max-w-md p-10">
      {error && !(error instanceof ApiError && error.status === 401) ? (
        <p role="alert" className="text-center text-sm text-destructive">{error.message}</p>
      ) : (
        <PageSkeleton />
      )}
    </main>
  );
}
