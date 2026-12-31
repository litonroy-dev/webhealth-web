"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/common/password-input";
import { Field } from "@/components/common/field";
import { useRegister } from "@/lib/api/hooks";
import { ApiError } from "@/lib/api/client";
import { passwordSchema } from "@/lib/validation";

const schema = z.object({
  name: z.string().trim().min(2, "At least 2 characters").max(100),
  email: z.string().trim().email("Enter a valid email"),
  password: passwordSchema,
});
type Values = z.infer<typeof schema>;

export default function RegisterPage() {
  const [done, setDone] = useState<string | null>(null);
  const reg = useRegister();
  const mailSent = reg.data?.verificationEmailSent !== false;
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema) });

  if (done) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{mailSent ? "Check your email" : "Account created"}</CardTitle>
          <CardDescription>
            {mailSent
              ? `We sent a verification link to ${done}. Verify your email, then log in.`
              : `Your account for ${done} is ready. You can log in now.`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button nativeButton={false} render={<Link href="/login" />} className="w-full">Go to log in</Button>
        </CardContent>
      </Card>
    );
  }

  const onSubmit = handleSubmit((values) =>
    reg.mutate(values, {
      onSuccess: () => setDone(values.email),
      onError: (err) => {
        if (err instanceof ApiError) {
          for (const [path, message] of Object.entries(err.fieldErrors)) {
            if (path === "name" || path === "email" || path === "password") setError(path, { message });
          }
        }
      },
    }),
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create your account</CardTitle>
        <CardDescription>Start monitoring your websites in minutes.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
          <Field id="name" label="Name" error={errors.name?.message}>
            <Input id="name" autoComplete="name" aria-invalid={!!errors.name} {...register("name")} />
          </Field>
          <Field id="email" label="Email" error={errors.email?.message}>
            <Input id="email" type="email" autoComplete="email" aria-invalid={!!errors.email} {...register("email")} />
          </Field>
          <Field id="password" label="Password" error={errors.password?.message} hint="8–72 characters with a letter and a number.">
            <PasswordInput id="password" autoComplete="new-password" aria-invalid={!!errors.password} {...register("password")} />
          </Field>
          <Button type="submit" disabled={reg.isPending}>{reg.isPending ? "Creating account…" : "Create account"}</Button>
          <p className="text-center text-sm text-muted-foreground">
            Already have an account? <Link href="/login" className="text-foreground hover:underline">Log in</Link>
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
