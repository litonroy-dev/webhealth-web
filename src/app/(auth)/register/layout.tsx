import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign up",
  description: "Create a free SiteStayUp account and start monitoring your website.",
  alternates: { canonical: "/register" },
};

export default function RegisterLayout({ children }: LayoutProps<"/register">) {
  return children;
}
