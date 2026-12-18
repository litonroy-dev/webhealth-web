import Link from "next/link";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 bg-muted/30 p-4">
      <Link href="/" className="font-heading text-xl font-semibold tracking-tight">
        WebHealth
      </Link>
      <div className="w-full max-w-sm">{children}</div>
    </main>
  );
}
