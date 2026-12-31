"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PasswordInput } from "@/components/common/password-input";
import { Field } from "@/components/common/field";
import { useResetPassword } from "@/lib/api/hooks";
import { passwordSchema } from "@/lib/validation";

const schema = z
  .object({ newPassword: passwordSchema, confirm: z.string() })
  .refine((v) => v.newPassword === v.confirm, { path: ["confirm"], message: "Passwords do not match" });

export function ResetForm() {
  const token = useSearchParams().get("token");
  const reset = useResetPassword();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });

  if (!token) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Invalid link</CardTitle>
          <CardDescription>This reset link is missing its token. Request a new one.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button nativeButton={false} render={<Link href="/forgot-password" />} className="w-full">Request new link</Button>
        </CardContent>
      </Card>
    );
  }

  if (reset.isSuccess) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Password updated</CardTitle>
          <CardDescription>You can now log in with your new password.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button nativeButton={false} render={<Link href="/login" />} className="w-full">Log in</Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Choose a new password</CardTitle>
        <CardDescription>It must be 8–72 characters with a letter and a number.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit((v) => reset.mutate({ token, newPassword: v.newPassword }))} className="flex flex-col gap-4" noValidate>
          <Field id="newPassword" label="New password" error={errors.newPassword?.message}>
            <PasswordInput id="newPassword" autoComplete="new-password" aria-invalid={!!errors.newPassword} {...register("newPassword")} />
          </Field>
          <Field id="confirm" label="Confirm password" error={errors.confirm?.message}>
            <PasswordInput id="confirm" autoComplete="new-password" aria-invalid={!!errors.confirm} {...register("confirm")} />
          </Field>
          <Button type="submit" disabled={reset.isPending}>{reset.isPending ? "Saving…" : "Reset password"}</Button>
        </form>
      </CardContent>
    </Card>
  );
}
