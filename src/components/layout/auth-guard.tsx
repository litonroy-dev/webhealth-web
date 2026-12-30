"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ApiError } from "@/lib/api/client";
import { useMe } from "@/lib/api/hooks";
import { ErrorState, PageSkeleton } from "@/components/common/states";
import type { User } from "@/lib/api/types";

/**
 * Client-side route guard. The session is validated by GET /auth/me, which transparently
 * refreshes an expired access token. (A proxy cookie check is not possible: the refresh
 * cookie is scoped to the API path and may live on a different origin.)
 */
export function RequireAuth({ children, render }: { children?: ReactNode; render?: (user: User) => ReactNode }) {
  const { data: user, error, isPending, refetch } = useMe();
  const router = useRouter();
  const pathname = usePathname();
  const unauthenticated = error instanceof ApiError && error.status === 401;

  useEffect(() => {
    // Keep the query string: invitation links carry their token there.
    if (unauthenticated) router.replace(`/login?next=${encodeURIComponent(pathname + window.location.search)}`);
  }, [unauthenticated, router, pathname]);

  if (isPending || unauthenticated) return <div className="p-6"><PageSkeleton /></div>;
  if (error || !user) return <div className="p-6"><ErrorState error={error} onRetry={() => refetch()} /></div>;
  return <>{render ? render(user) : children}</>;
}
