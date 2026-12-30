/** Public address of the site, used for canonical links, sitemap and share cards. */
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? (vercelHost ? `https://${vercelHost}` : "http://localhost:3000")
).replace(/\/+$/, "");

export const SITE_NAME = "SiteStayUp";
export const SITE_TITLE = "SiteStayUp · Website uptime, SEO and security monitoring";
export const SITE_DESCRIPTION =
  "Monitor uptime, SSL, domains, SEO, performance and security for your websites, and get alerted by email or Telegram when something breaks.";
