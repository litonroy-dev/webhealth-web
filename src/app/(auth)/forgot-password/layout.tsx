import type { Metadata } from "next";

// Account pages have nothing to offer in search results.
export const metadata: Metadata = { robots: { index: false } };

export default function Layout({ children }: LayoutProps<"/forgot-password">) {
  return children;
}
