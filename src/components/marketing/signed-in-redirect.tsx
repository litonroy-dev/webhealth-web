"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useMe } from "@/lib/api/hooks";

/** Sends signed-in users from the home page to their workspaces, without blocking the page content. */
export function SignedInRedirect() {
  const router = useRouter();
  const { data: user } = useMe();

  useEffect(() => {
    if (user) router.replace("/workspaces");
  }, [user, router]);

  return null;
}
