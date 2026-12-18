"use client";

import { useRef, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useVerifyEmail } from "@/lib/api/hooks";

export function VerifyEmail() {
  const token = useSearchParams().get("token");
  const verify = useVerifyEmail();
  const started = useRef(false);

  useEffect(() => {
    // Tokens are single-use: make sure we only submit once (StrictMode, Activity).
    if (token && !started.current) {
      started.current = true;
      verify.mutate(token);
    }
  }, [token, verify]);

  let title = "Verifying your email…";
  let description = "One moment please.";
  if (!token) {
    title = "Invalid link";
    description = "This verification link is missing its token.";
  } else if (verify.isSuccess) {
    title = "Email verified";
    description = "Your email is verified. You can log in now.";
  } else if (verify.isError) {
    title = "Verification failed";
    description = verify.error.message;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription aria-live="polite">{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <Button nativeButton={false} render={<Link href="/login" />} className="w-full">Go to log in</Button>
      </CardContent>
    </Card>
  );
}
