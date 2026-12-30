import Link from "next/link";
import { BrandIcon } from "@/components/common/brand";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 bg-muted/30 p-4">
      <Link href="/" className="flex items-center gap-2 font-heading text-xl font-semibold tracking-tight">
        <BrandIcon className="size-9" />
        SiteStayUp
      </Link>
      <div className="w-full max-w-sm">{children}</div>
    </main>
  );
}
