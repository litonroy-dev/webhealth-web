import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BrandIcon } from "@/components/common/brand";
import { SignedInRedirect } from "@/components/marketing/signed-in-redirect";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: SITE_TITLE },
  alternates: { canonical: "/" },
};

const FEATURES = [
  { title: "Uptime monitoring", text: "Check your pages and APIs on a schedule and open an incident when one goes down." },
  { title: "SSL, domain and DNS checks", text: "Hear about expiring certificates and domains before your visitors do." },
  { title: "SEO audits", text: "Crawl your site and find missing titles, broken links and other technical SEO issues." },
  { title: "Performance reports", text: "Track PageSpeed scores and spot the pages that are getting slower." },
  { title: "Security and hack detection", text: "Get warned about unexpected page changes, new scripts, redirects, DNS changes and blocklisting." },
  { title: "Alerts and reports", text: "Receive alerts by email or Telegram and export reports as PDF or Excel." },
];

const FAQ = [
  { q: "What does SiteStayUp monitor?", a: "Uptime, SSL certificates, domain expiry, DNS, SEO, performance and security of the websites you add." },
  { q: "Do I need to install anything?", a: "No. You add your website, prove you own it, and monitoring starts." },
  { q: "How will I know when something breaks?", a: "SiteStayUp sends an alert by email or Telegram, based on the events and severity you choose." },
  { q: "Is there a free plan?", a: "Yes. The free plan includes up to 5 websites and 10 monitors." },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: SITE_NAME,
  url: SITE_URL,
  description: SITE_DESCRIPTION,
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
};

export default function Home() {
  return (
    <>
      <SignedInRedirect />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <header className="mx-auto flex w-full max-w-5xl items-center justify-between p-4">
        <Link href="/" className="flex items-center gap-2 font-heading text-lg font-semibold tracking-tight">
          <BrandIcon />
          {SITE_NAME}
        </Link>
        <nav className="flex items-center gap-2">
          <Button variant="ghost" nativeButton={false} render={<Link href="/login" />}>Log in</Button>
          <Button nativeButton={false} render={<Link href="/register" />}>Sign up</Button>
        </nav>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-20 p-4 py-16">
        <section className="flex flex-col items-center gap-5 text-center">
          <h1 className="max-w-3xl font-heading text-4xl font-semibold tracking-tight md:text-5xl">
            Website monitoring that tells you before your visitors do
          </h1>
          <p className="max-w-2xl text-lg text-muted-foreground">{SITE_DESCRIPTION}</p>
          <Button size="lg" nativeButton={false} render={<Link href="/register" />}>Start monitoring for free</Button>
        </section>

        <section aria-labelledby="features" className="flex flex-col gap-6">
          <h2 id="features" className="text-center font-heading text-2xl font-semibold">Everything your website needs to stay healthy</h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <li key={f.title} className="rounded-2xl border p-5">
                <h3 className="font-medium">{f.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{f.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="faq" className="mx-auto flex w-full max-w-2xl flex-col gap-4">
          <h2 id="faq" className="text-center font-heading text-2xl font-semibold">Common questions</h2>
          {FAQ.map((item) => (
            <div key={item.q}>
              <h3 className="font-medium">{item.q}</h3>
              <p className="text-sm text-muted-foreground">{item.a}</p>
            </div>
          ))}
        </section>
      </main>

      <footer className="flex flex-col items-center gap-1 border-t p-6 text-center text-sm text-muted-foreground">
        <p>© {SITE_NAME}. Reliable website health and uptime monitoring.</p>
        <p>
          Developed by{" "}
          <a href="https://litonroy.vercel.app/" target="_blank" rel="noopener noreferrer" className="font-medium text-foreground underline-offset-4 hover:underline">
            Liton Dev
          </a>
        </p>
      </footer>
    </>
  );
}
