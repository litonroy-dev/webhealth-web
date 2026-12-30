import Image from "next/image";

export function BrandIcon({ className = "size-8" }: { className?: string }) {
  return <Image src="/logo-icon.png" alt="" width={64} height={64} className={`shrink-0 ${className}`} />;
}
